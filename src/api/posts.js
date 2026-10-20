import api, { toErrorResult } from "./client";

async function call(request) {
  try {
    const { data } = await request();
    return data;
  } catch (err) {
    return toErrorResult(err);
  }
}

export const getPosts = (limit = 10, page = 1) => call(() => api.get("/posts", { params: { limit, page } }));

export const getSinglePost = (postId) => call(() => api.get(`/posts/${postId}`));

export const getPostComments = (postId) => call(() => api.get(`/posts/${postId}/comments`));

export function createPostApi(body, image = null) {
  if (image) {
    const formData = new FormData();
    formData.append("body", body || "");
    formData.append("image", image);
    return call(() => api.post("/posts", formData));
  }
  return call(() => api.post("/posts", { body: body || "" }));
}

// Toggle like on a post
export const togglePostLike = (postId) => call(() => api.put(`/posts/${postId}/like`, {}));

export const getPostLikes = (postId, page = 1, limit = 20) =>
  call(() => api.get(`/posts/${postId}/likes`, { params: { page, limit } }));

export function updatePostApi(postId, body, image = null) {
  const formData = new FormData();
  if (image) {
    if (body !== undefined && body !== null) formData.append("body", body);
    formData.append("image", image);
  } else {
    formData.append("body", body || "");
  }
  return call(() => api.put(`/posts/${postId}`, formData));
}

export const deletePostApi = (postId) => call(() => api.delete(`/posts/${postId}`));

export const sharePostApi = (postId, body = "") =>
  call(() => api.post(`/posts/${postId}/share`, body ? { body } : {}));

export const bookmarkPostApi = (postId) => call(() => api.put(`/posts/${postId}/bookmark`, {}));

export const getBookmarksApi = () => call(() => api.get("/users/bookmarks"));

// The API may return bookmarked posts directly or wrapped as { post }
export function extractBookmarkedPosts(response) {
  const candidates = [response?.bookmarks, response?.posts, response?.data?.bookmarks, response?.data?.posts, response?.data];
  const list = candidates.find(Array.isArray) || [];
  return list.map((item) => (item?.post && typeof item.post === "object" ? item.post : item)).filter(Boolean);
}
