import api, { toErrorResult } from "./client";

// The API rejects comment content longer than 300 characters
const clean = (content) => (content || "").slice(0, 300);

async function call(request) {
  try {
    const { data } = await request();
    return data;
  } catch (err) {
    return toErrorResult(err);
  }
}

export const createCommentApi = (postId, content) =>
  call(() => api.post(`/posts/${postId}/comments`, { content: clean(content) }));

export const createReplyApi = (postId, commentId, content) =>
  call(() => api.post(`/posts/${postId}/comments/${commentId}/replies`, { content: clean(content) }));

export const getCommentRepliesApi = (postId, commentId, page = 1, limit = 10) =>
  call(() => api.get(`/posts/${postId}/comments/${commentId}/replies`, { params: { page, limit } }));

export const updateCommentApi = (postId, commentId, content) =>
  call(() => api.put(`/posts/${postId}/comments/${commentId}`, { content: clean(content) }));

export const deleteCommentApi = (postId, commentId) =>
  call(() => api.delete(`/posts/${postId}/comments/${commentId}`));

export function likeCommentApi(commentId, postId) {
  if (!postId) return Promise.resolve({ message: "Missing post id" });
  return call(() => api.put(`/posts/${postId}/comments/${commentId}/like`, {}));
}
