import { useState } from "react";
import { togglePostLike } from "../../../api/posts";
import { isLikedBy } from "../postHelpers";

/** Like state for one post: optimistic toggle, reconciled with the server's answer. */
export default function usePostLike(post, currentUserId, onUpdate) {
  // What the post (from the parent list) says. likesCount wins over likes.length because
  // onUpdate writes likesCount, while the likes array stays as the server first sent it.
  const sourceLiked = post?.liked ?? post?.isLiked ?? isLikedBy(post?.likes, currentUserId);
  const sourceCount = post?.likesCount ?? post?.likes?.length ?? 0;

  // Local optimistic value while a request is in flight; dropped once the post catches up
  const [override, setOverride] = useState(null);
  const sourceKey = `${sourceLiked}|${sourceCount}`;
  const [lastSourceKey, setLastSourceKey] = useState(sourceKey);
  if (lastSourceKey !== sourceKey) {
    setLastSourceKey(sourceKey);
    setOverride(null);
  }

  const liked = override?.liked ?? sourceLiked;
  const likesCount = override?.likesCount ?? sourceCount;
  const [isLiking, setIsLiking] = useState(false);

  const apply = (next) => {
    setOverride(next);
    onUpdate?.({ liked: next.liked, isLiked: next.liked, likesCount: next.likesCount });
  };

  const toggleLike = async () => {
    if (isLiking) return;
    setIsLiking(true);

    const previous = { liked, likesCount };
    const optimistic = { liked: !liked, likesCount: liked ? Math.max(0, likesCount - 1) : likesCount + 1 };
    apply(optimistic);

    const res = await togglePostLike(post._id);
    if (res?.success === false) {
      apply(previous);
    } else {
      const serverLiked =
        res?.data?.liked ?? res?.liked ?? (Array.isArray(res?.post?.likes) ? isLikedBy(res.post.likes, currentUserId) : optimistic.liked);
      const serverCount =
        res?.data?.likesCount ?? res?.likesCount ?? (Array.isArray(res?.post?.likes) ? res.post.likes.length : undefined);
      apply({ liked: serverLiked, likesCount: typeof serverCount === "number" ? serverCount : optimistic.likesCount });
    }
    setIsLiking(false);
  };

  return { liked, likesCount, isLiking, toggleLike };
}
