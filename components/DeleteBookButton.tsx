"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Dialog } from "radix-ui";
import { Loader2, Trash2, X } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { deleteBook } from "@/lib/actions/book.actions";

const DeleteBookButton = ({
	bookId,
	bookTitle,
	iconOnly = false,
}: {
	bookId: string;
	bookTitle: string;
	iconOnly?: boolean;
}) => {
	const [open, setOpen] = useState(false);
	const [isDeleting, setIsDeleting] = useState(false);
	const router = useRouter();

	const handleDelete = async () => {
		setIsDeleting(true);

		try {
			const result = await deleteBook(bookId);

			if (!result.success) {
				toast.error(String(result.error || "Failed to delete book"));
				return;
			}

			toast.success("Book deleted");
			setOpen(false);
			router.push("/");
			router.refresh();
		} catch (error) {
			console.error(error);
			toast.error("Failed to delete book");
		} finally {
			setIsDeleting(false);
		}
	};

	return (
		<Dialog.Root open={open} onOpenChange={setOpen}>
			<Dialog.Trigger asChild>
				{iconOnly ? (
					<button
						type="button"
						className="book-card-delete"
						aria-label={`Delete ${bookTitle}`}
					>
						<Trash2 className="size-[18px]" />
					</button>
				) : (
					<Button
						type="button"
						variant="destructive"
						className="delete-book-trigger"
					>
						<Trash2 className="size-4" />
						<span>Delete</span>
					</Button>
				)}
			</Dialog.Trigger>

			<Dialog.Portal>
				<Dialog.Overlay className="delete-book-modal-overlay" />
				<Dialog.Content className="delete-book-modal-content">
					<div className="delete-book-modal-header">
						<div>
							<Dialog.Title className="delete-book-modal-title">
								Delete book?
							</Dialog.Title>
							<Dialog.Description className="delete-book-modal-description">
								This will permanently remove{" "}
								<span className="font-semibold text-[#212a3b]">{bookTitle}</span>{" "}
								and its saved conversation data.
							</Dialog.Description>
						</div>

						<Dialog.Close asChild>
							<button
								type="button"
								className="delete-book-modal-close"
								aria-label="Close delete confirmation"
								disabled={isDeleting}
							>
								<X className="size-5" />
							</button>
						</Dialog.Close>
					</div>

					<div className="delete-book-modal-actions">
						<Dialog.Close asChild>
							<Button
								type="button"
								variant="outline"
								className="delete-book-cancel"
								disabled={isDeleting}
							>
								Cancel
							</Button>
						</Dialog.Close>

						<Button
							type="button"
							variant="destructive"
							className="delete-book-confirm"
							onClick={handleDelete}
							disabled={isDeleting}
						>
							{isDeleting ? (
								<Loader2 className="size-4 animate-spin" />
							) : (
								<Trash2 className="size-4" />
							)}
							<span>{isDeleting ? "Deleting..." : "Delete book"}</span>
						</Button>
					</div>
				</Dialog.Content>
			</Dialog.Portal>
		</Dialog.Root>
	);
};

export default DeleteBookButton;
