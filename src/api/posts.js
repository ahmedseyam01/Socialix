import api, { request } from "./client";
import { dataEntity, itemFrom, listFrom, valueFrom } from "./normalize";

const pickPost = (body) => ({ post: itemFrom(body, "post") ?? dataEntity(body) });

/** The server may answer a like with the new state, a count, or the whole post */
function pickLike(body) {
  const likes = itemFrom(body, "post")?.likes;
  return {
    liked: valueFrom(body, "boolean", "liked"),
    likesCount: valueFrom(body, "number", "likesCount") ?? (Array.isArray(likes) ? likes.length : undefined),
    likes: Array.isArray(likes) ? likes : undefined,
  };
}

/** Bookmarked posts can arrive as posts or wrapped as { post } */
const pickBookmarks = (body) => ({
  posts: listFrom(body, "bookmarks", "posts")
    .map((item) => (item?.post && typeof item.post === "object" ? item.post : item))
    .filter((post) => post?._id || post?.id),
});

function postForm(body, image) {
  const formData = new FormData();
  // With a new image the text is optional; without one, an empty body clears the text
  if (!image || (body !== undefined && body !== null)) formData.append("body", body || "");
  if (image) formData.append("image", image);
  return formData;
}

export const getPosts = (limit = 10, page = 1) =>
  request(() => api.get("/posts", { params: { limit, page } }), (body) => ({ posts: listFrom(body, "posts") }));

export const getPost = (postId) => request(() => api.get(`/posts/${postId}`), pickPost);

export const getPostComments = (postId) =>
  request(() => api.get(`/posts/${postId}/comments`), (body) => ({ comments: listFrom(body, "comments") }));

export const createPost = (body, image = null) =>
  request(() => api.post("/posts", image ? postForm(body, image) : { body: body || "" }), pickPost);

export const updatePost = (postId, body, image = null) => request(() => api.put(`/posts/${postId}`, postForm(body, image)), pickPost);

export const deletePost = (postId) => request(() => api.delete(`/posts/${postId}`));

export const sharePost = (postId, body = "") => request(() => api.post(`/posts/${postId}/share`, body ? { body } : {}), pickPost);

export const togglePostLike = (postId) => request(() => api.put(`/posts/${postId}/like`, {}), pickLike);

export const getPostLikes = (postId, page = 1, limit = 20) =>
  request(() => api.get(`/posts/${postId}/likes`, { params: { page, limit } }), (body) => ({ users: listFrom(body, "likes", "users") }));

export const toggleBookmark = (postId) =>
  request(() => api.put(`/posts/${postId}/bookmark`, {}), (body) => ({ bookmarked: valueFrom(body, "boolean", "bookmarked") }));

export const getBookmarks = () => request(() => api.get("/users/bookmarks"), pickBookmarks);
