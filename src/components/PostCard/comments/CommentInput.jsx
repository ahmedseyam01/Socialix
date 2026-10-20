import { useState, useRef } from "react";
import { closeOnEscape } from "../../../utils/a11y";
import { Divider } from "@heroui/react";
import EmojiPicker from "emoji-picker-react";
import UserAvatar from "../../UserAvatar/UserAvatar";
import { createCommentApi } from "../../../api/comments";
import { getPostComments } from "../../../api/posts";

export default function CommentInput({ currentUser, setComments, postId, onCommentAdded }) {
  const [commentText, setCommentText] = useState("");
  const [selectedImage, setSelectedImage] = useState(null);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef(null);

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      const img = new Image();
      img.src = evt.target.result;
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const maxDim = 800;
        let width = img.width;
        let height = img.height;
        if (width > height) {
          if (width > maxDim) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          }
        } else {
          if (height > maxDim) {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);
        const compressedDataUrl = canvas.toDataURL("image/jpeg", 0.7);

        setSelectedImage({
          file,
          previewUrl: compressedDataUrl,
        });
      };
    };
    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    setSelectedImage(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  async function createComment(event) {
    event.preventDefault();
    if ((!commentText.trim() && !selectedImage) || loading) {
      return;
    }

    setLoading(true);
    try {
      // Send zero-width spaces if no text is typed to satisfy RouteMisr API minimum 2 char length requirement
      const textToSubmit = commentText.trim() || "\u200B\u200B";
      const apiResponse = await createCommentApi(postId, textToSubmit);

      const isSuccess =
        apiResponse?.success === true ||
        apiResponse?.message === "comment created successfully" ||
        apiResponse?.data?.comment ||
        apiResponse?.comment;

      if (isSuccess) {
        const createdComment = apiResponse?.data?.comment || apiResponse?.comment;
        const commentId = createdComment?._id || createdComment?.id;

        // Persist comment image locally if attached
        if (selectedImage?.previewUrl && commentId) {
          try {
            const savedMap = JSON.parse(localStorage.getItem("comment_attached_images") || "{}");
            savedMap[commentId] = selectedImage.previewUrl;
            localStorage.setItem("comment_attached_images", JSON.stringify(savedMap));
          } catch (e) {
            console.error("Error saving comment image locally:", e);
          }
        }

        setCommentText("");
        setSelectedImage(null);
        setShowEmojiPicker(false);
        if (fileInputRef.current) fileInputRef.current.value = "";

        const refreshedComments = await getPostComments(postId);
        let updatedCommentsList = [];
        if (refreshedComments) {
          updatedCommentsList =
            refreshedComments.comments ||
            refreshedComments.data?.comments ||
            refreshedComments.data ||
            [];
        }
        setComments(updatedCommentsList);
        if (onCommentAdded) onCommentAdded(updatedCommentsList);
      } else {
        alert(apiResponse?.message || "Failed to create comment");
      }
    } catch (error) {
      console.error("Unexpected error during comment creation:", error);
    } finally {
      setLoading(false);
    }
  }

  const canSubmit = (commentText.trim().length > 0 || selectedImage !== null) && !loading;

  return (
    <>
      <Divider className="mt-2 mb-6 bg-surface-muted" />
      <div className="flex gap-4 items-start mb-8 px-2">
        <UserAvatar user={currentUser} size="md" showSkeleton />

        <form
          className="flex-1 bg-surface-muted border border-line focus-within:border-primary transition-all rounded-2xl p-3 pl-4 flex flex-col gap-3"
          onSubmit={createComment}
        >
          <input
            type="text"
            value={commentText}
            maxLength={300}
            onChange={(event) => setCommentText(event.target.value)}
            placeholder="Write a comment..."
            disabled={loading}
            className="bg-transparent dark:bg-transparent border-none outline-none text-md font-medium text-ink-soft placeholder:text-ink-faint w-full disabled:opacity-50"
          />

          {/* Attached Image Preview */}
          {selectedImage && (
            <div className="relative w-32 h-32 rounded-2xl overflow-hidden border-2 border-primary/30 shadow-md group my-1">
              <img
                src={selectedImage.previewUrl}
                alt="Comment attachment"
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={removeImage}
                className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-red-500 transition-colors shadow-sm cursor-pointer"
                title="Remove image" aria-label="Remove image"
              >
                <i className="fa-solid fa-xmark text-xs" />
              </button>
            </div>
          )}

          <div className="flex justify-between items-center mt-1 relative">
            <div className="flex gap-4 text-ink-faint relative items-center">
              <input
                type="file"
                hidden
                ref={fileInputRef}
                accept="image/*"
                onChange={handleImageChange}
              />
              <i
                className={`fa-regular fa-image cursor-pointer text-lg transition-all duration-200 hover:scale-110 ${
                  selectedImage ? "text-primary-ink font-bold" : "hover:text-primary-ink "
                }`}
                onClick={() => fileInputRef.current?.click()}
                title="Attach an image"
              />
              <i
                className="fa-regular fa-face-smile cursor-pointer text-lg transition-all duration-200 hover:scale-110 hover:text-[#eab308]"
                onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                title="Add emoji"
              />
              {showEmojiPicker && (
                <div
                  className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40 backdrop-blur-sm"
                  onClick={() => setShowEmojiPicker(false)}
                  onKeyDown={closeOnEscape(() => setShowEmojiPicker(false))}
                  role="dialog"
                  aria-label="Emoji picker"
                >
                  <div
                    className="[--epr-highlight-color:var(--primary-ink)] [--epr-hover-bg-color:var(--primary-soft)] [--epr-focus-bg-color:var(--primary-soft)] [--epr-search-border-color:var(--primary-ink)] [--epr-bg-color:var(--surface)] [--epr-category-label-bg-color:var(--surface)] shadow-[0_20px_50px_rgba(0,0,0,0.5)] rounded-2xl overflow-hidden border-[3px] border-primary/20 animate-appearance-in"
                    onClick={(event) => event.stopPropagation()}
                  >
                    <EmojiPicker
                      theme={document.documentElement.classList.contains("dark") ? "dark" : "light"}
                      width={360}
                      height={420}
                      onEmojiClick={(emojiData) => {
                        setCommentText((previousText) => previousText + emojiData.emoji);
                        setShowEmojiPicker(false);
                      }}
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2">
              {commentText.length > 0 && (
                <span className="text-xs font-bold text-ink-faint">
                  {300 - commentText.length}
                </span>
              )}
              <button
                type="submit"
                disabled={!canSubmit}
                className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 shadow-sm border ${
                  canSubmit
                    ? "bg-primary text-white border-primary scale-105 hover:scale-110 hover:bg-primary-hover active:scale-95 shadow-green-200/50 hover:shadow-green-300/60 cursor-pointer"
                    : "bg-surface text-ink-faint border-line cursor-not-allowed"
                }`}
              >
                {loading ? (
                  <i className="fa-solid fa-spinner fa-spin text-sm" />
                ) : (
                  <i
                    className={`fa-solid fa-paper-plane text-sm transition-transform ${
                      canSubmit ? "-ml-0.5" : ""
                    }`}
                  />
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </>
  );
}
