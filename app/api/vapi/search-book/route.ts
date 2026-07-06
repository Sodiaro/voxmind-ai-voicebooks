import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";

import { searchBookSegments } from "@/lib/actions/book.actions";

async function processBookSearch(bookId: unknown, clerkId: string, query: unknown) {
	if (bookId == null || query == null || query === "") {
		return { result: "Missing bookId or query" };
	}

	const bookIdStr = String(bookId);
	const queryStr = String(query).trim();

	if (
		!bookIdStr ||
		bookIdStr === "null" ||
		bookIdStr === "undefined" ||
		!queryStr
	) {
		return { result: "Missing bookId or query" };
	}

	const searchResult = await searchBookSegments(bookIdStr, clerkId, queryStr, 3);

	if (!searchResult.success || !searchResult.data?.length) {
		return { result: "No information found about this topic in the book." };
	}

	const combinedText = searchResult.data
		.map((segment) => (segment as { content: string }).content)
		.join("\n\n");

	return { result: combinedText };
}

export async function GET() {
	return NextResponse.json({ status: "ok" });
}

function parseArgs(args: unknown): Record<string, unknown> {
	if (!args) return {};
	if (typeof args === "string") {
		try {
			return JSON.parse(args);
		} catch {
			return {};
		}
	}
	return args as Record<string, unknown>;
}

export async function POST(request: Request) {
	try {
		const { userId } = await auth();

		if (!userId) {
			return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
		}

		const body = await request.json();

		console.log("Vapi search-book request:", JSON.stringify(body, null, 2));

		const functionCall = body?.message?.functionCall;
		const toolCallList =
			body?.message?.toolCallList || body?.message?.toolCalls;

		if (functionCall) {
			const { name, parameters } = functionCall;
			const parsed = parseArgs(parameters);

			if (name === "searchBook") {
				const result = await processBookSearch(parsed.bookId, userId, parsed.query);
				return NextResponse.json(result);
			}

			return NextResponse.json({ result: `Unknown function: ${name}` });
		}

		if (!toolCallList || toolCallList.length === 0) {
			return NextResponse.json({
				results: [{ result: "No tool calls found" }],
			});
		}

		const results = [];

		for (const toolCall of toolCallList) {
			const { id, function: func } = toolCall;
			const name = func?.name;
			const args = parseArgs(func?.arguments);

			if (name === "searchBook") {
				const searchResult = await processBookSearch(args.bookId, userId, args.query);
				results.push({ toolCallId: id, ...searchResult });
			} else {
				results.push({ toolCallId: id, result: `Unknown function: ${name}` });
			}
		}

		return NextResponse.json({ results });
	} catch (error) {
		console.error("Vapi search-book error:", error);
		return NextResponse.json({
			results: [{ result: "Error processing request" }],
		});
	}
}
