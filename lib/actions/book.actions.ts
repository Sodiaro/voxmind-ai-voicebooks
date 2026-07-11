'use server';

import {CreateBook, TextSegment} from "@/types";
import {connectToDatabase} from "@/database/mongoose";
import {escapeRegex, generateSlug, serializeData} from "@/lib/utils";
import Book from "@/database/models/book.model";
import BookSegment from "@/database/models/book-segment.model";
import VoiceSession from "@/database/models/voice-session.model";
import mongoose from "mongoose";
import {auth} from "@clerk/nextjs/server";
import { del } from "@vercel/blob";
import { revalidatePath } from "next/cache";

export const getAllBooks = async (search?: string) => {
    try {
        await connectToDatabase();

        const { userId } = await auth();

        if (!userId) {
            return {
                success: true,
                data: []
            }
        }

        let query: Record<string, unknown> = { clerkId: userId };

        if (search) {
            const escapedSearch = escapeRegex(search);
            const regex = new RegExp(escapedSearch, 'i');
            query = {
                clerkId: userId,
                $or: [
                    { title: { $regex: regex } },
                    { author: { $regex: regex } },
                ]
            };
        }

        const books = await Book.find(query).sort({ createdAt: -1 }).lean();

        return {
            success: true,
            data: serializeData(books)
        }
    } catch (e) {
        console.error('Error connecting to database', e);
        return {
            success: false, error: e
        }
    }
}

export const checkBookExists = async (title: string) => {
    try {
        await connectToDatabase();

        const { userId } = await auth();

        if (!userId) {
            return {
                exists: false,
            }
        }

        const slug = generateSlug(title);

        const existingBook = await Book.findOne({ clerkId: userId, slug }).lean();

        if(existingBook) {
            return {
                exists: true,
                book: serializeData(existingBook)
            }
        }

        return {
            exists: false,
        }
    } catch (e) {
        console.error('Error checking book exists', e);
        return {
            exists: false, error: e
        }
    }
}

export const createBook = async (data: CreateBook) => {
    try {
        await connectToDatabase();

        const { userId } = await auth();

        if (!userId || userId !== data.clerkId) {
            return { success: false, error: "Unauthorized" };
        }

        const slug = generateSlug(data.title);

        const existingBook = await Book.findOne({ clerkId: userId, slug }).lean();

        if(existingBook) {
            return {
                success: true,
                data: serializeData(existingBook),
                alreadyExists: true,
            }
        }

        const { getUserPlan } = await import("@/lib/subscription.server");
        const { PLAN_LIMITS } = await import("@/lib/subscription-constants");

        const plan = await getUserPlan();
        const limits = PLAN_LIMITS[plan];

        const bookCount = await Book.countDocuments({ clerkId: userId });

        if (bookCount >= limits.maxBooks) {
            const { revalidatePath } = await import("next/cache");
            revalidatePath("/");

            return {
                success: false,
                error: `You have reached the maximum number of books allowed for your ${plan} plan (${limits.maxBooks}). Please upgrade to add more books.`,
                isBillingError: true,
            };
        }

        const book = await Book.create({...data, clerkId: userId, slug, totalSegments: 0});

        return {
            success: true,
            data: serializeData(book),
        }
    } catch (e) {
        console.error('Error creating a book', e);

        return {
            success: false,
            error: e,
        }
    }
}

export const getBookBySlug = async (slug: string) => {
    try {
        await connectToDatabase();

        const { userId } = await auth();

        if (!userId) {
            return { success: false, error: 'Unauthorized' };
        }

        const book = await Book.findOne({ clerkId: userId, slug }).lean();

        if (!book) {
            return { success: false, error: 'Book not found' };
        }

        return {
            success: true,
            data: serializeData(book)
        }
    } catch (e) {
        console.error('Error fetching book by slug', e);
        return {
            success: false, error: e
        }
    }
}

export const deleteBook = async (bookId: string) => {
    try {
        await connectToDatabase();

        const { userId } = await auth();

        if (!userId) {
            return { success: false, error: "Unauthorized" };
        }

        if (!mongoose.Types.ObjectId.isValid(bookId)) {
            return { success: false, error: "Invalid book id" };
        }

        const bookObjectId = new mongoose.Types.ObjectId(bookId);
        const book = await Book.findOne({ _id: bookObjectId, clerkId: userId }).lean();

        if (!book) {
            return { success: false, error: "Book not found" };
        }

        await Promise.all([
            BookSegment.deleteMany({ bookId: bookObjectId, clerkId: userId }),
            VoiceSession.deleteMany({ bookId: bookObjectId, clerkId: userId }),
            Book.deleteOne({ _id: bookObjectId, clerkId: userId }),
        ]);

        const blobsToDelete = [book.fileURL, book.coverURL].filter(Boolean) as string[];

        if (blobsToDelete.length > 0) {
            try {
                await del(blobsToDelete);
            } catch (error) {
                console.error("Error deleting book blobs", error);
            }
        }

        revalidatePath("/");
        revalidatePath(`/books/${book.slug}`);

        return { success: true };
    } catch (e) {
        console.error("Error deleting book", e);

        return {
            success: false,
            error: e instanceof Error ? e.message : "Failed to delete book",
        }
    }
}

export const saveBookSegments = async (bookId: string, clerkId: string, segments: TextSegment[]) => {
    try {
        await connectToDatabase();

        const { userId } = await auth();

        if (!userId || userId !== clerkId) {
            return { success: false, error: "Unauthorized" };
        }

        const book = await Book.findOne({ _id: bookId, clerkId: userId }).lean();

        if (!book) {
            return { success: false, error: "Book not found" };
        }

        console.log('Saving book segments...');

        const segmentsToInsert = segments.map(({ text, segmentIndex, pageNumber, wordCount }) => ({
            clerkId, bookId, content: text, segmentIndex, pageNumber, wordCount
        }));

        await BookSegment.insertMany(segmentsToInsert);

        await Book.findOneAndUpdate({ _id: bookId, clerkId: userId }, { totalSegments: segments.length });

        console.log('Book segments saved successfully.');

        return {
            success: true,
            data: { segmentsCreated: segments.length}
        }
    } catch (e) {
        console.error('Error saving book segments', e);

        return {
            success: false,
            error: e,
        }
    }
}

export const searchBookSegments = async (bookId: string, clerkId: string, query: string, limit: number = 5) => {
    try {
        await connectToDatabase();

        console.log(`Searching for: "${query}" in book ${bookId}`);

        const bookObjectId = new mongoose.Types.ObjectId(bookId);

        let segments: Record<string, unknown>[] = [];
        try {
            segments = await BookSegment.find({
                clerkId,
                bookId: bookObjectId,
                $text: { $search: query },
            })
                .select('_id bookId content segmentIndex pageNumber wordCount')
                .sort({ score: { $meta: 'textScore' } })
                .limit(limit)
                .lean();
        } catch {
            segments = [];
        }

        if (segments.length === 0) {
            const keywords = query.split(/\s+/).filter((k) => k.length > 2);
            const pattern = keywords.map(escapeRegex).join('|');

            segments = await BookSegment.find({
                clerkId,
                bookId: bookObjectId,
                content: { $regex: pattern, $options: 'i' },
            })
                .select('_id bookId content segmentIndex pageNumber wordCount')
                .sort({ segmentIndex: 1 })
                .limit(limit)
                .lean();
        }

        console.log(`Search complete. Found ${segments.length} results`);

        return {
            success: true,
            data: serializeData(segments),
        };
    } catch (error) {
        console.error('Error searching segments:', error);
        return {
            success: false,
            error: (error as Error).message,
            data: [],
        };
    }
};
