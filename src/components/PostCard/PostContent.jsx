import { Link } from "react-router-dom";
import UserAvatar from "../UserAvatar/UserAvatar";
import { handleOf, profilePath } from "./postHelpers";

function PostImage({ src, alt, onOpen, className = "" }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label="View image full screen"
      className={`block w-full p-0 border border-line bg-surface-muted overflow-hidden shadow-sm cursor-zoom-in ${className}`}
    >
      <img src={src} alt={alt} loading="lazy" className="w-full h-auto max-h-[600px] object-cover hover:scale-[1.01] transition-transform duration-500" />
    </button>
  );
}

/** Post text, the quoted original (for shares), and the attached image. */
export default function PostContent({ post, body, sharedPost, onOpenImage }) {
  return (
    <>
      {body && (
        <p className="text-ink text-md sm:text-base mt-1 sm:mt-2 ml-1 sm:ml-2 mb-3 sm:mb-4 font-medium leading-relaxed whitespace-pre-wrap tracking-wide">
          {body}
        </p>
      )}

      {sharedPost && (
        <div className="w-full bg-surface-muted rounded-2xl border border-line-strong p-3 sm:p-4 mb-4">
          <div className="flex items-center justify-between gap-2 mb-3">
            <Link to={profilePath(sharedPost.user)} className="flex items-center gap-2.5 no-underline text-inherit group min-w-0 flex-1">
              <UserAvatar user={sharedPost.user} size="md" className="shrink-0" />
              <div className="flex flex-col min-w-0">
                <span className="font-bold text-sm sm:text-md text-ink group-hover:text-primary-ink transition-colors truncate">
                  {sharedPost.user?.name || "Original Author"}
                </span>
                <span className="text-ink-faint text-xs font-semibold truncate">@{handleOf(sharedPost.user)}</span>
              </div>
            </Link>
            <Link
              to={`/post/${sharedPost._id || post._id}`}
              className="text-primary-ink font-extrabold text-xs sm:text-sm hover:underline flex items-center gap-1.5 no-underline shrink-0 whitespace-nowrap bg-primary-soft px-2.5 py-1 rounded-lg"
            >
              Original Post <i className="fa-solid fa-arrow-up-right-from-square text-2xs" aria-hidden="true" />
            </Link>
          </div>

          {(sharedPost.body || sharedPost.content) && (
            <p className="text-ink-soft text-sm sm:text-md font-medium leading-relaxed mb-3 whitespace-pre-wrap px-1">
              {sharedPost.body || sharedPost.content}
            </p>
          )}

          {sharedPost.image && <PostImage src={sharedPost.image} alt="Original post media" onOpen={() => onOpenImage(sharedPost.image)} className="rounded-xl sm:rounded-2xl" />}
        </div>
      )}

      {!sharedPost && post.image && <PostImage src={post.image} alt="Post media" onOpen={() => onOpenImage(post.image)} className="rounded-card mb-5" />}
    </>
  );
}
