import Link from "next/link";
import {BookCardProps} from "@/types";
import Image from "next/image";
import DeleteBookButton from "@/components/DeleteBookButton";

const BookCard = ({ _id, title, author, coverURL, slug }: BookCardProps) => {
    return (
        <article className="book-card">
            <Link href={`/books/${slug}`} className="book-card-link">
                <figure className="book-card-figure">
                    <div className="book-card-cover-wrapper">
                        <Image src={coverURL} alt={title} width={133} height={200} className="book-card-cover" />
                    </div>

                    <figcaption className="book-card-meta">
                        <h3 className="book-card-title">{title}</h3>
                        <p className="book-card-author">{author}</p>
                    </figcaption>
                </figure>
            </Link>

            <DeleteBookButton bookId={_id} bookTitle={title} iconOnly />
        </article>
    )
}
export default BookCard
