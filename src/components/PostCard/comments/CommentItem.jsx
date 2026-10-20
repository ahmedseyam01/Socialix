import { useContext, useState } from "react";
import { AuthContext } from "../../../context/contexts";
import UserAvatar from "../../UserAvatar/UserAvatar";
import PostMenu from "../PostMenu";
import CommentBubble from "./CommentBubble";
import CommentEditForm from "./CommentEditForm";
import ReplyForm from "./ReplyForm";
import CommentList from "./CommentList";
import useCommentLike from "./hooks/useCommentLike";
import useReplies from "./hooks/useReplies";
import { commentIdOf, isCommentOwner, replyCountOf } from "./commentHelpers";

const ACTION = "flex items-center gap-1.5 text-xs font-bold tracking-tight transition-colors bg-transparent border-0 p-0 cursor-pointer";

/** One comment (or reply) with its actions, edit mode, reply box and nested replies. */
export default function CommentItem({ comment, postId, depth, onEdited, onDeleteRequest }) {
  const { userProfile } = useContext(AuthContext);
  const commentId = commentIdOf(comment);
  const [isEditing, setIsEditing] = useState(false);
  const [isReplying, setIsReplying] = useState(false);

  const { liked, likesCount, isLiking, toggleLike } = useCommentLike(comment, postId, userProfile?._id || userProfile?.id);
  const { replies, setReplies, isVisible, isLoading, toggleVisible, addReply } = useReplies(comment, postId);
  const replyCount = replyCountOf(comment, replies);

  return (
    <div className={`flex flex-col w-full ${depth > 0 ? "pl-10 mt-3" : ""}`}>
      <div className="flex gap-3 relative">
        {depth > 0 && (
          <div className="absolute left-[-22px] top-[-12px] bottom-1/2 w-4 border-l-2 border-b-2 border-line rounded-bl-xl" aria-hidden="true" />
        )}
        <UserAvatar user={comment.commentCreator} size="sm" className="mt-1 shrink-0 z-10" />

        <div className="flex flex-col gap-1 flex-1 min-w-0">
          {isEditing ? (
            <CommentEditForm
              comment={comment}
              postId={postId}
              onCancel={() => setIsEditing(false)}
              onSaved={(content) => {
                setIsEditing(false);
                onEdited(content);
              }}
            />
          ) : (
            <>
              <div className="flex items-start gap-2">
                <CommentBubble comment={comment} likesCount={likesCount} />
                {isCommentOwner(comment, userProfile) && (
                  <PostMenu
                    label="Comment options"
                    items={[
                      {
                        label: "Edit",
                        icon: "fa-regular fa-pen-to-square",
                        onSelect: () => {
                          setIsReplying(false);
                          setIsEditing(true);
                        },
                      },
                      { label: "Delete", icon: "fa-regular fa-trash-can", danger: true, onSelect: onDeleteRequest },
                    ]}
                  />
                )}
              </div>

              <div className="flex items-center gap-6 pl-4 mt-1.5 pb-2">
                <button
                  type="button"
                  onClick={toggleLike}
                  disabled={isLiking}
                  aria-pressed={liked}
                  className={`${ACTION} ${liked ? "text-blue-600 dark:text-blue-400 font-extrabold" : "text-ink-muted hover:text-blue-600"}`}
                >
                  <i className={`${liked ? "fa-solid" : "fa-regular"} fa-thumbs-up text-sm`} aria-hidden="true" />
                  Like
                  {likesCount > 0 && (
                    <span className={`text-xs font-black px-1.5 rounded-full ${liked ? "bg-blue-100 text-blue-700" : "bg-line-strong text-ink-soft"}`}>
                      {likesCount}
                    </span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setIsReplying((open) => !open)}
                  aria-expanded={isReplying}
                  className={`${ACTION} text-ink-muted hover:text-primary-ink`}
                >
                  <i className="fa-solid fa-reply text-sm opacity-80" aria-hidden="true" />
                  Reply
                </button>
              </div>

              {replyCount > 0 && (
                <button
                  type="button"
                  aria-expanded={isVisible}
                  onClick={toggleVisible}
                  className="flex items-center gap-3 ml-2 mt-2 text-primary-ink/70 hover:text-primary-ink font-extrabold uppercase text-xs group transition-colors bg-transparent border-0 p-0 cursor-pointer"
                >
                  <span
                    className={`h-[1.5px] transition-all ${isVisible ? "w-7 bg-line-strong" : "w-7 bg-primary/40 group-hover:w-10 group-hover:bg-primary"}`}
                    aria-hidden="true"
                  />
                  {isVisible ? "Hide replies" : `View replies (${replyCount})`}
                  {isLoading && <i className="fa-solid fa-spinner fa-spin text-2xs ml-1" aria-hidden="true" />}
                </button>
              )}

              {isReplying && (
                <ReplyForm
                  postId={postId}
                  commentId={commentId}
                  onCancel={() => setIsReplying(false)}
                  onSent={(reply) => {
                    setIsReplying(false);
                    addReply(reply);
                  }}
                />
              )}
            </>
          )}

          {isVisible && replies.length > 0 && (
            <CommentList comments={replies} postId={postId} onCommentsChange={setReplies} depth={depth + 1} />
          )}
        </div>
      </div>
    </div>
  );
}
