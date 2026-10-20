import { useContext, useId, useRef, useState } from "react";
import { Divider } from "@heroui/react";
import Button from "../ui/Button";
import Card from "../ui/Card";
import EmojiPickerDialog from "../ui/EmojiPickerDialog";
import UserAvatar from "../UserAvatar/UserAvatar";
import { useToast } from "../ui/toastContext";
import { AuthContext } from "../../context/contexts";
import * as postsApi from "../../api/posts";
import { resizeImage } from "../../utils/image";
import { insertAtCursor } from "../../utils/text";

const TOOL = "flex items-center gap-2 cursor-pointer px-3 py-2 rounded-xl transition-all text-sm font-bold border-0";

/**
 * "What's on your mind?" box. Publishes the post, then calls onCreated(post)
 * — post is null when the server didn't send it back, so the caller should refetch.
 */
export default function PostComposer({ onCreated, autoFocus = false, className = "" }) {
  const { userProfile } = useContext(AuthContext);
  const toast = useToast();
  const textareaId = useId();
  const textareaRef = useRef(null);
  const fileInputRef = useRef(null);

  const [text, setText] = useState("");
  const [image, setImage] = useState(null); // { file, previewUrl }
  const [isEmojiOpen, setIsEmojiOpen] = useState(false);
  const [isPosting, setIsPosting] = useState(false);

  const canPost = (text.trim().length > 0 || image !== null) && !isPosting;

  const handleImageSelect = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = ""; // so picking the same file again still triggers onChange
    if (!file) return;
    try {
      setImage({ file, previewUrl: await resizeImage(file) });
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleEmoji = (emoji) => {
    const { value, restoreCursor } = insertAtCursor(textareaRef.current, text, emoji);
    setText(value);
    requestAnimationFrame(restoreCursor);
  };

  const handleSubmit = async () => {
    if (!canPost) return;
    setIsPosting(true);
    const result = await postsApi.createPost(text.trim(), image?.file ?? null);
    setIsPosting(false);

    if (!result.success) {
      toast.error(result.message || "Failed to publish post.");
      return;
    }
    setText("");
    setImage(null);
    toast.success("Post published!");
    onCreated?.(result.post ? { ...result.post, user: result.post.user?.name ? result.post.user : userProfile } : null);
  };

  return (
    <Card padded={false} className={`p-5 ${className}`}>
      <div className="flex gap-4 items-start mb-4">
        <UserAvatar user={userProfile} size="lg" showSkeleton />
        <div className="flex-1">
          <label htmlFor={textareaId} className="sr-only">
            Write a post
          </label>
          <textarea
            id={textareaId}
            ref={textareaRef}
            autoFocus={autoFocus}
            value={text}
            onChange={(event) => setText(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
                event.preventDefault();
                handleSubmit();
              }
            }}
            placeholder="What's on your mind?"
            rows={text.length > 80 || text.includes("\n") ? 4 : 2}
            className="w-full bg-surface-muted/80 rounded-2xl px-5 py-3.5 text-ink-soft font-medium text-base placeholder:text-ink-faint focus:outline-none focus:bg-surface-muted/60 transition-colors resize-none min-h-[54px] leading-relaxed"
          />
        </div>
      </div>

      {image && (
        <div className="mb-4 sm:ml-[64px] relative w-fit">
          <div className="relative rounded-2xl overflow-hidden border-2 border-line shadow-sm">
            <img src={image.previewUrl} alt="Selected attachment" className="max-h-72 max-w-full object-contain rounded-2xl" />
            <button
              type="button"
              onClick={() => setImage(null)}
              aria-label="Remove image"
              className="absolute top-2 right-2 bg-black/60 hover:bg-black/80 text-white w-8 h-8 rounded-full flex items-center justify-center transition-all shadow-md cursor-pointer border-0"
            >
              <i className="fa-solid fa-xmark text-sm" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      <Divider className="mb-4 bg-surface-muted/50" />

      <div className="flex justify-between items-center gap-2">
        <div className="flex gap-2">
          <input type="file" hidden ref={fileInputRef} accept="image/*" onChange={handleImageSelect} />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className={`${TOOL} ${image ? "bg-primary-soft text-primary-ink" : "bg-transparent hover:bg-surface-muted text-ink-muted"}`}
          >
            <i className="fa-regular fa-image text-xl text-green-500" aria-hidden="true" />
            <span className="text-md">Photo</span>
          </button>
          <button
            type="button"
            onClick={() => setIsEmojiOpen(true)}
            className={`${TOOL} bg-transparent hover:bg-surface-muted text-ink-muted`}
          >
            <i className="fa-regular fa-face-smile text-yellow-500 text-xl" aria-hidden="true" />
            <span className="text-md">Emoji</span>
          </button>
        </div>

        <Button onClick={handleSubmit} disabled={!canPost} isLoading={isPosting} size="lg" className="px-10">
          {isPosting ? "Publishing..." : "Post"}
        </Button>
      </div>

      {text.trim().length > 0 && (
        <p className="text-xs text-ink-faint mt-2 text-right font-medium">
          Press <kbd className="bg-surface-muted px-1.5 py-0.5 rounded text-2xs font-mono">Ctrl+Enter</kbd> to publish
        </p>
      )}

      <EmojiPickerDialog open={isEmojiOpen} onClose={() => setIsEmojiOpen(false)} onPick={handleEmoji} />
    </Card>
  );
}
