export const idOf = (entity) => (typeof entity === "object" && entity !== null ? entity._id || entity.id : entity);

export function isLikedBy(likes, userId) {
  if (!Array.isArray(likes) || !userId) return false;
  return likes.some((like) => String(idOf(like)) === String(userId));
}

export const handleOf = (user) => (user?.username || user?.name?.split(" ")[0] || "user").toLowerCase();

export const profilePath = (user) => (idOf(user) ? `/profile/${idOf(user)}` : "/profile");

/** Comments + replies, falling back to the server's count when comments aren't loaded */
export function countComments(comments, fallbackCount = 0) {
  if (!comments?.length) return fallbackCount;
  return comments.reduce((total, comment) => {
    const replies = typeof comment.repliesCount === "number" ? comment.repliesCount : comment.replies?.length || 0;
    return total + 1 + replies;
  }, 0);
}
