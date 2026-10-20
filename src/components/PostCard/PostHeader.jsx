import { Link } from "react-router-dom";
import UserAvatar from "../UserAvatar/UserAvatar";
import { formatTimeAgo } from "../../utils/timeFormat";
import { handleOf, profilePath } from "./postHelpers";
import PostMenu from "./PostMenu";

export default function PostHeader({ post, isBookmarked, isBookmarking, onToggleBookmark, menuItems }) {
  return (
    <header className="flex justify-between items-center p-3.5 sm:p-5 pb-2 sm:pb-3">
      <Link to={profilePath(post.user)} className="flex gap-2.5 sm:gap-3.5 items-center no-underline text-inherit group min-w-0 flex-1 pr-2">
        <div className="relative shrink-0">
          <UserAvatar user={post.user} size="lg" />
          <span className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-green-500 border-2 border-surface rounded-full" aria-hidden="true" />
        </div>
        <div className="flex flex-col min-w-0">
          <h3 className="text-md sm:text-base font-extrabold leading-tight text-ink group-hover:text-primary-ink transition-colors tracking-tight truncate m-0">
            {post.user?.name || "Anonymous"}
          </h3>
          <div className="flex items-center gap-1.5 mt-0.5 sm:mt-1 text-ink-faint text-xs sm:text-sm font-semibold flex-wrap">
            <span className="font-bold text-ink-muted truncate max-w-[100px] sm:max-w-none">@{handleOf(post.user)}</span>
            <span className="opacity-30" aria-hidden="true">•</span>
            <time dateTime={post.createdAt} className="shrink-0">{formatTimeAgo(post.createdAt)}</time>
          </div>
        </div>
      </Link>

      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        <button
          type="button"
          onClick={onToggleBookmark}
          disabled={isBookmarking}
          aria-pressed={isBookmarked}
          aria-label={isBookmarked ? "Remove from saved" : "Save post"}
          title={isBookmarked ? "Remove from saved" : "Save post"}
          className={`w-8 h-8 rounded-full flex items-center justify-center transition-all cursor-pointer active:scale-95 border-0 disabled:opacity-60 ${
            isBookmarked ? "bg-primary text-white hover:bg-primary-hover" : "bg-primary-soft text-primary-ink"
          }`}
        >
          <i
            className={`text-sm ${isBookmarking ? "fa-solid fa-spinner fa-spin" : isBookmarked ? "fa-solid fa-bookmark" : "fa-regular fa-bookmark"}`}
            aria-hidden="true"
          />
        </button>
        <PostMenu items={menuItems} />
      </div>
    </header>
  );
}
