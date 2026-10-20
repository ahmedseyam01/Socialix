import { useState } from "react";
import * as commentsApi from "../../../../api/comments";
import { isLikedBy } from "../../postHelpers";
import { commentIdOf } from "../commentHelpers";

/** Like state for one comment: optimistic toggle, rolled back if the server rejects it. */
export default function useCommentLike(comment, postId, currentUserId) {
  const sourceLiked = comment.liked ?? comment.isLiked ?? isLikedBy(comment.likes, currentUserId);
  const sourceCount = comment.likesCount ?? (Array.isArray(comment.likes) ? comment.likes.length : 0);

  const [override, setOverride] = useState(null);
  const [isLiking, setIsLiking] = useState(false);
  const liked = override?.liked ?? sourceLiked;
  const likesCount = override?.likesCount ?? sourceCount;

  const toggleLike = async () => {
    if (isLiking) return;
    setIsLiking(true);
    const previous = { liked, likesCount };
    const optimistic = { liked: !liked, likesCount: liked ? Math.max(0, likesCount - 1) : likesCount + 1 };
    setOverride(optimistic);

    const result = await commentsApi.toggleCommentLike(postId, commentIdOf(comment));
    setOverride(
      result.success
        ? { liked: result.liked ?? optimistic.liked, likesCount: result.likesCount ?? optimistic.likesCount }
        : previous
    );
    setIsLiking(false);
  };

  return { liked, likesCount, isLiking, toggleLike };
}
