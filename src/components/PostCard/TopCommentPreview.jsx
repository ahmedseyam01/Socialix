import { Link } from "react-router-dom";
import UserAvatar from "../UserAvatar/UserAvatar";
import { formatTimeAgo } from "../../utils/timeFormat";
import { profilePath } from "./postHelpers";

export default function TopCommentPreview({ postId, comment }) {
  const author = comment.commentCreator;
  return (
    <footer className="flex flex-col px-5 pb-5">
      <hr className="w-full mt-2 mb-5 border-line" />
      <div className="flex gap-3.5 mb-4 w-full">
        <Link to={profilePath(author)} aria-label={`${author?.name || "Commenter"}'s profile`}>
          <UserAvatar user={author} size="sm" className="mt-0.5" />
        </Link>
        <div className="bg-surface-muted px-4 py-3 rounded-2xl w-fit max-w-[88%] shadow-sm">
          <div className="flex items-center gap-2 mb-1">
            <Link to={profilePath(author)} className="font-bold text-md text-ink hover:underline tracking-tight no-underline">
              {author?.name || "Anonymous"}
            </Link>
            <time dateTime={comment.createdAt} className="text-ink-faint text-xs ml-1">
              {formatTimeAgo(comment.createdAt)}
            </time>
          </div>
          <p className="text-sm text-ink font-medium leading-normal whitespace-pre-wrap m-0">{comment.content}</p>
        </div>
      </div>
      <Link to={`/post/${postId}`} className="text-primary-ink text-sm font-extrabold hover:underline self-start ml-[54px] no-underline tracking-wide">
        View all comments →
      </Link>
    </footer>
  );
}
