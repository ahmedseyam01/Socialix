import { useState } from "react";
import EmojiPicker from "emoji-picker-react";
import { createReplyApi } from "../../../api/comments";
import { closeOnEscape } from "../../../utils/a11y";

/** Reply box under a comment. Calls onSent(reply) — reply may be null if the API didn't return it. */
export default function ReplyForm({ postId, commentId, onSent, onCancel }) {
  const [text, setText] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState("");
  const [showEmoji, setShowEmoji] = useState(false);

  const canSend = text.trim().length > 0 && !isSending;

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!canSend) return;
    setIsSending(true);
    setError("");
    const res = await createReplyApi(postId, commentId, text);
    setIsSending(false);
    if (res?.success === false) {
      setError(res.message || "Failed to send.");
      return;
    }
    setText("");
    onSent(res?.reply || res?.data?.reply || null);
  };

  return (
    <form onSubmit={handleSubmit} className="mt-2.5 flex flex-col bg-surface border border-primary/20 rounded-2xl p-3 shadow-sm animate-appearance-in">
      {error && (
        <div role="alert" className="mb-2 text-red-500 text-xs font-bold bg-red-50 dark:bg-red-950/40 px-2 py-1 rounded">
          {error}
        </div>
      )}
      <label htmlFor={`reply-${commentId}`} className="sr-only">
        Write a reply
      </label>
      <textarea
        id={`reply-${commentId}`}
        autoFocus
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder="Write a reply..."
        className="w-full bg-transparent border-none outline-none text-sm font-medium text-ink-soft min-h-[22px] resize-none overflow-hidden mb-2.5"
      />
      <div className="flex justify-between items-center">
        <button
          type="button"
          onClick={() => setShowEmoji(true)}
          aria-label="Add emoji"
          className="text-ink-faint hover:text-yellow-500 bg-transparent border-0 p-0 cursor-pointer transition-transform hover:scale-110"
        >
          <i className="fa-regular fa-face-smile text-base" aria-hidden="true" />
        </button>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onCancel}
            aria-label="Cancel reply"
            className="w-8 h-8 rounded-full flex items-center justify-center bg-surface text-ink-faint shadow-sm border border-line hover:bg-red-50 hover:text-red-600 transition-colors cursor-pointer"
          >
            <i className="fa-solid fa-xmark text-sm" aria-hidden="true" />
          </button>
          <button
            type="submit"
            disabled={!canSend}
            aria-label="Send reply"
            className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors shadow-sm border cursor-pointer disabled:cursor-default ${
              canSend ? "bg-primary text-white border-primary" : "bg-surface text-ink-faint border-line"
            }`}
          >
            <i className={isSending ? "fa-solid fa-spinner fa-spin text-2xs" : "fa-solid fa-paper-plane text-xs"} aria-hidden="true" />
          </button>
        </div>
      </div>

      {showEmoji && (
        <div
          role="dialog"
          aria-label="Emoji picker"
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/10 backdrop-blur-sm"
          onClick={() => setShowEmoji(false)}
          onKeyDown={closeOnEscape(() => setShowEmoji(false))}
        >
          <div className="bg-surface p-2 rounded-2xl shadow-2xl" onClick={(event) => event.stopPropagation()}>
            <EmojiPicker
              width={350}
              height={400}
              onEmojiClick={(emojiData) => {
                setText((current) => current + emojiData.emoji);
                setShowEmoji(false);
              }}
            />
          </div>
        </div>
      )}
    </form>
  );
}
