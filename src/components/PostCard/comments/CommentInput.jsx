import { useId, useRef, useState } from "react";
import { Divider } from "@heroui/react";
import UserAvatar from "../../UserAvatar/UserAvatar";
import EmojiPickerDialog from "../../ui/EmojiPickerDialog";
import { useToast } from "../../ui/toastContext";
import * as commentsApi from "../../../api/comments";
import * as postsApi from "../../../api/posts";
import { resizeImage } from "../../../utils/image";
import { commentIdOf, saveCommentImage } from "./commentHelpers";

// The API needs at least 2 characters, so an image-only comment sends two invisible ones
const IMAGE_ONLY_CONTENT = "\u200B\u200B";

const ICON_BUTTON = "text-lg bg-transparent border-0 p-0 cursor-pointer transition-all duration-200 hover:scale-110";

/** "Write a comment..." box. After posting, reloads the post's comments and hands them to onCommentsChange. */
export default function CommentInput({ currentUser, postId, onCommentsChange }) {
  const toast = useToast();
  const inputId = useId();
  const fileInputRef = useRef(null);
  const [text, setText] = useState("");
  const [image, setImage] = useState(null); // { previewUrl }
  const [isEmojiOpen, setIsEmojiOpen] = useState(false);
  const [isSending, setIsSending] = useState(false);

  const canSubmit = (text.trim().length > 0 || image !== null) && !isSending;

  const handleImageChange = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      // Kept small: the API has no comment images, so they're stored in this browser
      setImage({ previewUrl: await resizeImage(file, { maxDim: 800, quality: 0.7 }) });
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!canSubmit) return;
    setIsSending(true);

    const result = await commentsApi.createComment(postId, text.trim() || IMAGE_ONLY_CONTENT);
    if (!result.success) {
      setIsSending(false);
      toast.error(result.message || "Failed to post the comment.");
      return;
    }

    const commentId = commentIdOf(result.comment);
    if (image && commentId && !saveCommentImage(commentId, image.previewUrl)) {
      toast.error("The comment was posted, but the image couldn't be saved.");
    }
    setText("");
    setImage(null);

    const refreshed = await postsApi.getPostComments(postId);
    setIsSending(false);
    if (refreshed.success) onCommentsChange(refreshed.comments);
  };

  return (
    <>
      <Divider className="mt-2 mb-6 bg-surface-muted" />
      <div className="flex gap-4 items-start mb-8 px-2">
        <UserAvatar user={currentUser} size="md" showSkeleton />

        <form
          className="flex-1 bg-surface-muted border border-line focus-within:border-primary transition-all rounded-2xl p-3 pl-4 flex flex-col gap-3"
          onSubmit={handleSubmit}
        >
          <label htmlFor={inputId} className="sr-only">
            Write a comment
          </label>
          <input
            id={inputId}
            type="text"
            value={text}
            maxLength={commentsApi.MAX_COMMENT_LENGTH}
            onChange={(event) => setText(event.target.value)}
            placeholder="Write a comment..."
            disabled={isSending}
            className="bg-transparent border-none outline-none text-md font-medium text-ink-soft placeholder:text-ink-faint w-full disabled:opacity-50"
          />

          {image && (
            <div className="relative w-32 h-32 rounded-2xl overflow-hidden border-2 border-primary/30 shadow-md my-1">
              <img src={image.previewUrl} alt="Comment attachment" className="w-full h-full object-cover" />
              <button
                type="button"
                onClick={() => setImage(null)}
                aria-label="Remove image"
                className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-red-500 transition-colors shadow-sm cursor-pointer border-0"
              >
                <i className="fa-solid fa-xmark text-xs" aria-hidden="true" />
              </button>
            </div>
          )}

          <div className="flex justify-between items-center mt-1">
            <div className="flex gap-4 items-center">
              <input type="file" hidden ref={fileInputRef} accept="image/*" onChange={handleImageChange} />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                aria-label="Attach an image"
                className={`${ICON_BUTTON} ${image ? "text-primary-ink" : "text-ink-faint hover:text-primary-ink"}`}
              >
                <i className="fa-regular fa-image" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setIsEmojiOpen(true)}
                aria-label="Add emoji"
                className={`${ICON_BUTTON} text-ink-faint hover:text-yellow-500`}
              >
                <i className="fa-regular fa-face-smile" aria-hidden="true" />
              </button>
            </div>

            <div className="flex items-center gap-2">
              {text.length > 0 && (
                <span className="text-xs font-bold text-ink-faint" aria-label="Characters left">
                  {commentsApi.MAX_COMMENT_LENGTH - text.length}
                </span>
              )}
              <button
                type="submit"
                disabled={!canSubmit}
                aria-label="Send comment"
                className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 shadow-sm border ${
                  canSubmit
                    ? "bg-primary text-white border-primary hover:bg-primary-hover active:scale-95 cursor-pointer"
                    : "bg-surface text-ink-faint border-line cursor-not-allowed"
                }`}
              >
                <i className={isSending ? "fa-solid fa-spinner fa-spin text-sm" : "fa-solid fa-paper-plane text-sm"} aria-hidden="true" />
              </button>
            </div>
          </div>
        </form>
      </div>

      <EmojiPickerDialog open={isEmojiOpen} onClose={() => setIsEmojiOpen(false)} onPick={(emoji) => setText((current) => current + emoji)} />
    </>
  );
}
