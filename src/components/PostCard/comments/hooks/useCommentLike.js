import { useState } from "react";
import { likeCommentApi } from "../../../../api/comments";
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

    const res = await likeCommentApi(commentIdOf(comment), postId);
    if (res?.success === false) {
      setOverride(previous);
    } else {
      const serverCount = res?.data?.likesCount ?? res?.likesCount;
      const serverLiked = res?.data?.liked ?? res?.liked;
      setOverride({
        liked: typeof serverLiked === "boolean" ? serverLiked : optimistic.liked,
        likesCount: typeof serverCount === "number" ? serverCount : optimistic.likesCount,
      });
    }
    setIsLiking(false);
  };

  return { liked, likesCount, isLiking, toggleLike };
}
