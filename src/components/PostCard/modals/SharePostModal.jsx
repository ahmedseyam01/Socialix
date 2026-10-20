import { useState } from "react";
import Modal from "../../ui/Modal";
import Button from "../../ui/Button";
import UserAvatar from "../../UserAvatar/UserAvatar";
import { useToast } from "../../ui/toastContext";
import { sharePostApi } from "../../../api/posts";
import { formatTimeAgo } from "../../../utils/timeFormat";

/**
 * Share a post with an optional caption. The server creates the new post;
 * we use what it returns instead of keeping a local copy.
 */
export default function SharePostModal({ post, body, currentUser, onClose, onShared }) {
  const toast = useToast();
  const [caption, setCaption] = useState("");
  const [isSharing, setIsSharing] = useState(false);

  const handleShare = async () => {
    if (isSharing) return;
    setIsSharing(true);
    const res = await sharePostApi(post._id, caption);
    setIsSharing(false);

    if (res?.success === false) {
      toast.error(res?.message || "Failed to share post.");
      return;
    }
    const created = res?.data?.post || res?.post || (res?.data?._id ? res.data : null);
    const sharedPost = created && {
      ...created,
      user: created.user?.name ? created.user : currentUser,
      sharedPost: created.sharedPost?.user ? created.sharedPost : post,
    };
    onShared(sharedPost);
    toast.success("Post shared to your feed!");
    onClose();
  };

  return (
    <Modal
      open
      onClose={onClose}
      title="Share Post"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleShare} isLoading={isSharing} icon="fa-solid fa-share-nodes">
            {isSharing ? "Sharing..." : "Share Now"}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-3">
          <UserAvatar user={currentUser} size="lg" />
          <div className="flex flex-col">
            <span className="font-bold text-ink">{currentUser?.name}</span>
            <span className="text-xs text-ink-faint font-semibold flex items-center gap-1">
              <i className="fa-solid fa-earth-americas text-2xs" aria-hidden="true" /> Public
            </span>
          </div>
        </div>

        <label htmlFor={`share-caption-${post._id}`} className="sr-only">
          Caption
        </label>
        <textarea
          id={`share-caption-${post._id}`}
          value={caption}
          onChange={(event) => setCaption(event.target.value)}
          placeholder="Say something about this post..."
          rows={3}
          autoFocus
          className="w-full bg-surface-muted rounded-2xl p-4 text-ink font-medium text-md focus:outline-none focus:border-primary transition-colors resize-none border border-line"
        />

        <div className="rounded-2xl border border-line-strong bg-surface-muted p-4 flex flex-col gap-2.5">
          <div className="flex items-center gap-2.5">
            <UserAvatar user={post.user} size="sm" />
            <div className="flex flex-col">
              <span className="font-bold text-ink text-sm">{post.user?.name || "User"}</span>
              <span className="text-xs text-ink-faint">{formatTimeAgo(post.createdAt)}</span>
            </div>
          </div>
          {body && <p className="text-ink-soft text-xs font-medium line-clamp-3 leading-relaxed whitespace-pre-wrap m-0">{body}</p>}
          {post.image && (
            <div className="rounded-xl overflow-hidden max-h-40 border border-line bg-surface-muted mt-1">
              <img src={post.image} alt="Original post media" className="w-full h-full object-cover max-h-40" />
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}
