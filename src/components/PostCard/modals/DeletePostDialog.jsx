import { useState } from "react";
import Modal from "../../ui/Modal";
import Button from "../../ui/Button";
import { useToast } from "../../ui/toastContext";
import { deletePostApi } from "../../../api/posts";

export default function DeletePostDialog({ postId, onClose, onDeleted }) {
  const toast = useToast();
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    if (isDeleting) return;
    setIsDeleting(true);
    const res = await deletePostApi(postId);
    setIsDeleting(false);

    if (res?.success === false) {
      toast.error(res?.message || "Failed to delete post.");
      return;
    }
    toast.success("Post deleted.");
    onClose();
    onDeleted();
  };

  return (
    <Modal open onClose={onClose} size="sm" title="Delete post?">
      <div className="text-center">
        <div className="w-14 h-14 rounded-full bg-red-50 dark:bg-red-950/40 text-red-500 mx-auto flex items-center justify-center mb-4 text-2xl">
          <i className="fa-regular fa-trash-can" aria-hidden="true" />
        </div>
        <p className="text-ink-muted text-sm font-medium mb-6 leading-relaxed">
          Are you sure you want to delete this post? This action cannot be undone.
        </p>
        <div className="flex gap-3">
          <Button variant="secondary" fullWidth onClick={onClose}>
            Cancel
          </Button>
          <Button variant="danger" fullWidth onClick={handleDelete} isLoading={isDeleting}>
            {isDeleting ? "Deleting..." : "Delete"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
