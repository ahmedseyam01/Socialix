import { useContext, useState } from "react";
import { Link } from "react-router-dom";
import { AuthContext, BookmarksContext } from "../../Context/contexts";
import { useToast } from "../ui/toastContext";
import CommentInput from "./comments/CommentInput";
import CommentList from "./comments/CommentList";
import PostHeader from "./PostHeader";
import PostContent from "./PostContent";
import PostActions from "./PostActions";
import TopCommentPreview from "./TopCommentPreview";
import ImageLightbox from "./modals/ImageLightbox";
import LikesModal from "./modals/LikesModal";
import EditPostModal from "./modals/EditPostModal";
import DeletePostDialog from "./modals/DeletePostDialog";
import SharePostModal from "./modals/SharePostModal";
import usePostLike from "./hooks/usePostLike";
import { countComments, idOf } from "./postHelpers";

/**
 * A post in a feed. Reports every change to the parent list through
 * `onUpdate(changes)` — see utils/postList.js for how lists apply it.
 */
export default function PostCard({ post, isSingleView = false, onUpdate }) {
  const toast = useToast();
  const { userProfile } = useContext(AuthContext);
  const { isBookmarked, toggleBookmark } = useContext(BookmarksContext);
  const currentUser = userProfile || { name: "User", photo: "" };
  const currentUserId = idOf(currentUser);

  const { liked, likesCount, isLiking, toggleLike } = usePostLike(post, currentUserId, onUpdate);

  const [comments, setComments] = useState(post?.comments || []);
  const [commentsOpen, setCommentsOpen] = useState(isSingleView);
  const [isBookmarking, setIsBookmarking] = useState(false);
  // Which dialog is open: null | "image" | "likes" | "edit" | "delete" | "share"
  const [dialog, setDialog] = useState(null);
  const [lightboxSrc, setLightboxSrc] = useState(null);

  if (!post) return null;

  // sharesCount wins: onUpdate writes it, while the shares array stays as first loaded
  const sharesCount = post.sharesCount ?? post.shares?.length ?? 0;
  const body = post.body || post.content;
  const sharedPost = post.sharedPost || post.originalPost || post.post || post.quotedPost;
  const isMyPost = Boolean(currentUserId && idOf(post.user) && String(idOf(post.user)) === String(currentUserId));
  const bookmarked = isBookmarked(post._id);
  const closeDialog = () => setDialog(null);

  const handleToggleBookmark = async () => {
    if (isBookmarking) return;
    setIsBookmarking(true);
    const result = await toggleBookmark(post._id);
    setIsBookmarking(false);
    if (!result.ok) {
      toast.error(result.message || "Couldn't update saved posts.");
      return;
    }
    toast.success(result.bookmarked ? "Post saved." : "Post removed from saved.");
    onUpdate?.({ isBookmarked: result.bookmarked });
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/post/${post._id}`);
      toast.success("Post link copied to clipboard!");
    } catch {
      toast.error("Couldn't copy the link.");
    }
  };

  const menuItems = [
    {
      label: bookmarked ? "Unsave Post" : "Save Post",
      icon: `${bookmarked ? "fa-solid" : "fa-regular"} fa-bookmark text-blue-500`,
      onSelect: handleToggleBookmark,
    },
    ...(isMyPost
      ? [
          { label: "Edit Post", icon: "fa-regular fa-pen-to-square text-primary-ink", onSelect: () => setDialog("edit") },
          { label: "Delete Post", icon: "fa-regular fa-trash-can", danger: true, onSelect: () => setDialog("delete") },
        ]
      : [{ label: "Copy Link", icon: "fa-regular fa-copy text-ink-muted", onSelect: handleCopyLink }]),
  ];

  const handleShared = (newPost) => {
    onUpdate?.({ sharesCount: sharesCount + 1, ...(newPost ? { newSharedPost: newPost } : {}) });
  };

  return (
    <>
      <article className="w-full bg-surface shadow-sm sm:shadow-md border-y sm:border border-line sm:rounded-card overflow-hidden transition-shadow duration-300 hover:shadow-lg">
        <PostHeader
          post={post}
          isBookmarked={bookmarked}
          isBookmarking={isBookmarking}
          onToggleBookmark={handleToggleBookmark}
          menuItems={menuItems}
        />

        <div className="px-3.5 sm:px-6 py-2">
          <PostContent
            post={post}
            body={body}
            sharedPost={sharedPost}
            onOpenImage={(src) => {
              setLightboxSrc(src);
              setDialog("image");
            }}
          />

          {!isSingleView && (
            <div className="flex justify-end mb-2">
              <Link to={`/post/${post._id}`} className="text-primary-ink text-sm font-extrabold hover:underline flex items-center gap-1.5 no-underline">
                View details <i className="fa-solid fa-arrow-right-long text-xs" aria-hidden="true" />
              </Link>
            </div>
          )}

          <PostActions
            postId={post._id}
            isSingleView={isSingleView}
            liked={liked}
            likesCount={likesCount}
            isLiking={isLiking}
            onToggleLike={toggleLike}
            onShowLikes={() => setDialog("likes")}
            sharesCount={sharesCount}
            onShare={() => setDialog("share")}
            commentsCount={countComments(comments, post.commentsCount || 0)}
            commentsOpen={commentsOpen}
            onToggleComments={() => setCommentsOpen((open) => !open)}
          />

          {commentsOpen && (
            <>
              <CommentInput
                currentUser={currentUser}
                setComments={setComments}
                postId={post._id}
                onCommentAdded={(list) => onUpdate?.({ comments: list, commentsCount: list.length })}
              />
              <CommentList
                comments={comments}
                postId={post._id}
                onCommentsChange={(list) => {
                  setComments(list);
                  onUpdate?.({ comments: list, commentsCount: list.length });
                }}
              />
            </>
          )}
        </div>

        {!isSingleView && post.topComment && <TopCommentPreview postId={post._id} comment={post.topComment} />}
      </article>

      {dialog === "image" && <ImageLightbox src={lightboxSrc} onClose={closeDialog} />}
      {dialog === "likes" && <LikesModal postId={post._id} likesCount={likesCount} onClose={closeDialog} />}
      {dialog === "edit" && <EditPostModal post={post} initialBody={body} onClose={closeDialog} onSaved={(changes) => onUpdate?.(changes)} />}
      {dialog === "delete" && <DeletePostDialog postId={post._id} onClose={closeDialog} onDeleted={() => onUpdate?.({ isDeleted: true })} />}
      {dialog === "share" && (
        <SharePostModal post={post} body={body} currentUser={currentUser} onClose={closeDialog} onShared={handleShared} />
      )}
    </>
  );
}
