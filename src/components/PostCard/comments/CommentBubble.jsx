import { formatTimeAgo } from "../../../utils/timeFormat";
import { parseCommentContent } from "./commentHelpers";

/** The grey bubble: author, time, text, image, and the floating like counter. */
export default function CommentBubble({ comment, likesCount }) {
  const { text, image } = parseCommentContent(comment);

  return (
    <div className="relative bg-surface-muted px-4 py-2.5 rounded-card w-fit min-w-[150px] max-w-[95%] shadow-sm hover:shadow-md transition-shadow border border-transparent hover:border-line-strong">
      <div className="flex items-center gap-2 mb-0.5">
        <span className="font-bold text-sm text-ink">{comment.commentCreator?.name}</span>
        <time dateTime={comment.createdAt} className="text-ink-faint text-xs font-medium">
          {formatTimeAgo(comment.createdAt)}
        </time>
      </div>

      {text && <p className="text-sm text-ink font-medium leading-normal break-words m-0">{text}</p>}
      {image && (
        <div className="mt-2 rounded-2xl overflow-hidden max-w-[260px] border border-line shadow-sm bg-black/5">
          <img src={image} alt="Comment attachment" className="w-full h-auto max-h-52 object-cover" />
        </div>
      )}

      {likesCount > 0 && (
        <span
          className="absolute -bottom-2 right-2 bg-surface border border-line shadow-sm rounded-full px-1.5 py-0.5 flex items-center gap-1 z-10"
          aria-label={`${likesCount} ${likesCount === 1 ? "like" : "likes"}`}
        >
          <span className="w-3.5 h-3.5 rounded-full bg-blue-600 text-white flex items-center justify-center text-2xs shrink-0">
            <i className="fa-solid fa-thumbs-up" aria-hidden="true" />
          </span>
          <span className="text-2xs font-bold text-ink-soft leading-none" aria-hidden="true">
            {likesCount}
          </span>
        </span>
      )}
    </div>
  );
}
