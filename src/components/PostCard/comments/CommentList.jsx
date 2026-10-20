import { useState } from "react";
import Modal from "../../ui/Modal";
import Button from "../../ui/Button";
import { useToast } from "../../ui/toastContext";
import * as commentsApi from "../../../api/comments";
import CommentItem from "./CommentItem";
import { commentIdOf } from "./commentHelpers";

/**
 * A list of comments (or of replies, when depth > 0).
 * The list is owned by the parent: every edit/delete is reported as a new list
 * through onCommentsChange, so nothing here can drift out of sync.
 */
export default function CommentList({ comments, postId, onCommentsChange, depth = 0 }) {
  const toast = useToast();
  const [pendingDeleteId, setPendingDeleteId] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  if (!Array.isArray(comments) || comments.length === 0) return null;

  const updateComment = (commentId, changes) =>
    onCommentsChange(comments.map((c) => (commentIdOf(c) === commentId ? { ...c, ...changes } : c)));

  const confirmDelete = async () => {
    const commentId = pendingDeleteId;
    setIsDeleting(true);
    const result = await commentsApi.deleteComment(postId, commentId);
    setIsDeleting(false);
    setPendingDeleteId(null);
    if (!result.success) {
      toast.error(result.message || "Could not delete the comment.");
      return;
    }
    onCommentsChange(comments.filter((c) => commentIdOf(c) !== commentId));
    toast.success("Comment deleted.");
  };

  return (
    <>
      <div className={`flex flex-col ${depth === 0 ? "gap-6 px-2 mb-4" : "gap-1"}`}>
        {comments.map((comment, index) => {
          const commentId = commentIdOf(comment);
          return (
            <CommentItem
              key={commentId || `comment-${index}`}
              comment={comment}
              postId={postId}
              depth={depth}
              onEdited={(content) => updateComment(commentId, { content })}
              onDeleteRequest={() => setPendingDeleteId(commentId)}
            />
          );
        })}
      </div>

      <Modal
        open={Boolean(pendingDeleteId)}
        onClose={() => setPendingDeleteId(null)}
        size="sm"
        title={depth > 0 ? "Delete this reply?" : "Delete this comment?"}
        footer={
          <>
            <Button variant="secondary" onClick={() => setPendingDeleteId(null)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={confirmDelete} isLoading={isDeleting}>
              Delete
            </Button>
          </>
        }
      >
        <div className="flex items-start gap-4">
          <div className="w-11 h-11 rounded-full bg-red-50 dark:bg-red-950/40 flex items-center justify-center shrink-0">
            <i className="fa-solid fa-triangle-exclamation text-red-500 text-lg" aria-hidden="true" />
          </div>
          <p className="text-sm text-ink-muted m-0 pt-2.5">This will be permanently removed.</p>
        </div>
      </Modal>
    </>
  );
}
