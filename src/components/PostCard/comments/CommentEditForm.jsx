import { useState } from "react";
import * as commentsApi from "../../../api/comments";
import { commentIdOf } from "./commentHelpers";

/** Inline edit of a comment. Ctrl/⌘+Enter saves, Escape cancels. */
export default function CommentEditForm({ comment, postId, onSaved, onCancel }) {
  const [text, setText] = useState(comment.content || "");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  const save = async () => {
    const content = text.trim();
    if (!content || isSaving) return;
    setIsSaving(true);
    setError("");
    const result = await commentsApi.updateComment(postId, commentIdOf(comment), content);
    setIsSaving(false);
    if (!result.success) {
      setError(result.message || "Failed to update comment.");
      return;
    }
    onSaved(content);
  };

  return (
    <div className="flex flex-col gap-2 w-full animate-appearance-in">
      <div className="bg-surface-muted px-4 py-3 rounded-card w-full shadow-sm border border-primary/20 relative">
        <div className="flex items-center gap-2 mb-2">
          <span className="font-bold text-sm text-ink">{comment.commentCreator?.name}</span>
          <span className="text-xs font-bold text-primary-ink uppercase opacity-70">Editing...</span>
        </div>
        <label htmlFor={`edit-${commentIdOf(comment)}`} className="sr-only">
          Edit comment
        </label>
        <textarea
          id={`edit-${commentIdOf(comment)}`}
          autoFocus
          value={text}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) save();
            if (event.key === "Escape") onCancel();
          }}
          placeholder="Edit your comment..."
          className="w-full bg-transparent border-none outline-none text-sm font-medium text-ink resize-none min-h-[60px] pb-6"
        />
        <button
          type="button"
          onClick={save}
          disabled={!text.trim() || isSaving}
          aria-label="Save changes"
          title="Save changes"
          className="absolute bottom-2.5 right-2.5 w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center shadow-md hover:bg-primary-hover transition-all active:scale-95 disabled:opacity-50 border-0 cursor-pointer"
        >
          <i className={isSaving ? "fa-solid fa-spinner fa-spin text-2xs" : "fa-solid fa-paper-plane text-xs"} aria-hidden="true" />
        </button>
      </div>

      {error && (
        <p role="alert" className="text-red-500 text-xs font-bold pl-2 m-0">
          {error}
        </p>
      )}

      <div className="flex items-center gap-4 pl-2">
        <button type="button" onClick={onCancel} className="text-xs font-extrabold text-ink-muted hover:text-red-500 transition-colors bg-transparent border-0 cursor-pointer p-0">
          Cancel
        </button>
        <span className="hidden sm:inline text-2xs text-ink-faint font-medium ml-auto pr-4">Ctrl+Enter to save</span>
      </div>
    </div>
  );
}
