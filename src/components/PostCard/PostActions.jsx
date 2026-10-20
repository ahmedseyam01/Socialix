import { Link } from "react-router-dom";

const ACTION_BUTTON =
  "flex flex-1 items-center justify-center gap-1.5 sm:gap-2.5 font-bold text-sm sm:text-md py-2.5 sm:py-3.5 rounded-xl cursor-pointer transition-all active:scale-95 select-none bg-transparent border-0 disabled:opacity-60";

/** Counters row (likes / shares / comments) + the Like / Comment / Share buttons. */
export default function PostActions({
  postId,
  isSingleView,
  liked,
  likesCount,
  isLiking,
  onToggleLike,
  onShowLikes,
  sharesCount,
  isSharing,
  onShare,
  commentsCount,
  commentsOpen,
  onToggleComments,
}) {
  return (
    <>
      <hr className="my-2 border-line" />

      <div className="flex justify-between items-center px-1 text-ink-faint text-sm font-bold py-2">
        <div className="flex items-center gap-3 sm:gap-5">
          <button
            type="button"
            onClick={onShowLikes}
            disabled={likesCount === 0}
            aria-label={`${likesCount} ${likesCount === 1 ? "like" : "likes"}, see who liked`}
            className="flex items-center gap-2 cursor-pointer group bg-transparent border-0 p-0 disabled:cursor-default"
          >
            <span className={`p-2 rounded-full transition-all ${liked ? "bg-blue-100 dark:bg-blue-950/60" : "bg-blue-50 dark:bg-blue-950/30 group-hover:bg-blue-100"}`}>
              <i className={`fa-solid fa-thumbs-up text-sm sm:text-md ${liked ? "text-blue-600 dark:text-blue-400" : "text-blue-500"}`} aria-hidden="true" />
            </span>
            <span className={`font-bold text-sm sm:text-md ${liked ? "text-blue-600 dark:text-blue-400" : "text-ink-muted group-hover:text-blue-600"}`}>
              {likesCount}
            </span>
          </button>

          <span className="flex items-center gap-2" aria-label={`${sharesCount} shares`}>
            <span className="bg-purple-50 dark:bg-purple-950/30 p-2 rounded-full">
              <i className="fa-solid fa-share-nodes text-purple-500 text-sm sm:text-md" aria-hidden="true" />
            </span>
            <span className="font-bold text-ink-muted text-sm sm:text-md">{sharesCount}</span>
          </span>
        </div>

        {isSingleView ? (
          <span className="font-extrabold text-xs sm:text-sm uppercase tracking-wider">{commentsCount} comments</span>
        ) : (
          <Link to={`/post/${postId}`} className="hover:text-ink-soft transition-colors font-extrabold text-xs sm:text-sm uppercase tracking-wider text-ink-faint no-underline">
            {commentsCount} comments
          </Link>
        )}
      </div>

      <hr className="my-2 border-line" />

      <div className="flex justify-between items-center py-1 gap-1 sm:gap-2">
        <button
          type="button"
          onClick={onToggleLike}
          disabled={isLiking}
          aria-pressed={liked}
          className={`${ACTION_BUTTON} ${
            liked
              ? "text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/40 hover:bg-blue-100"
              : "text-ink-muted hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/30"
          }`}
        >
          <i className={`text-base sm:text-xl ${isLiking ? "fa-solid fa-spinner fa-spin" : liked ? "fa-solid fa-thumbs-up" : "fa-regular fa-thumbs-up"}`} aria-hidden="true" />
          <span>{liked ? "Liked" : "Like"}</span>
        </button>

        <button
          type="button"
          onClick={onToggleComments}
          aria-expanded={commentsOpen}
          className={`${ACTION_BUTTON} ${commentsOpen ? "text-primary-ink bg-primary-soft" : "text-ink-muted hover:text-primary-ink hover:bg-primary-soft"}`}
        >
          <i className={`text-base sm:text-xl ${commentsOpen ? "fa-solid fa-comment" : "fa-regular fa-comment"}`} aria-hidden="true" />
          <span>Comment</span>
        </button>

        <button
          type="button"
          onClick={onShare}
          disabled={isSharing}
          className={`${ACTION_BUTTON} text-ink-muted hover:text-purple-600 dark:hover:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-950/30`}
        >
          <i className={`text-base sm:text-xl ${isSharing ? "fa-solid fa-spinner fa-spin text-purple-600" : "fa-regular fa-share-from-square"}`} aria-hidden="true" />
          <span>Share</span>
        </button>
      </div>
    </>
  );
}
