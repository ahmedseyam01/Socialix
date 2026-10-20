// Apply a PostCard `onUpdate` payload to a list of posts
export function applyPostUpdate(posts, postId, updatedData) {
  let list = posts;
  if (updatedData?.newSharedPost) {
    list = [updatedData.newSharedPost, ...list];
  }
  if (updatedData?.isDeleted) {
    return list.filter((postItem) => postItem._id !== postId);
  }
  return list.map((postItem) => (postItem._id === postId ? { ...postItem, ...updatedData } : postItem));
}
