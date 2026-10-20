import api, { request } from "./client";
import { itemFrom, listFrom, valueFrom } from "./normalize";

// The API rejects comment content longer than 300 characters
export const MAX_COMMENT_LENGTH = 300;
const clean = (content) => (content || "").slice(0, MAX_COMMENT_LENGTH);

const commentsUrl = (postId) => `/posts/${postId}/comments`;

export const createComment = (postId, content) =>
  request(() => api.post(commentsUrl(postId), { content: clean(content) }), (body) => ({ comment: itemFrom(body, "comment") }));

export const createReply = (postId, commentId, content) =>
  request(
    () => api.post(`${commentsUrl(postId)}/${commentId}/replies`, { content: clean(content) }),
    (body) => ({ reply: itemFrom(body, "reply", "comment") })
  );

export const getReplies = (postId, commentId, page = 1, limit = 10) =>
  request(
    () => api.get(`${commentsUrl(postId)}/${commentId}/replies`, { params: { page, limit } }),
    (body) => ({ replies: listFrom(body, "replies", "comments") })
  );

export const updateComment = (postId, commentId, content) =>
  request(() => api.put(`${commentsUrl(postId)}/${commentId}`, { content: clean(content) }));

export const deleteComment = (postId, commentId) => request(() => api.delete(`${commentsUrl(postId)}/${commentId}`));

export const toggleCommentLike = (postId, commentId) =>
  request(
    () => api.put(`${commentsUrl(postId)}/${commentId}/like`, {}),
    (body) => ({ liked: valueFrom(body, "boolean", "liked"), likesCount: valueFrom(body, "number", "likesCount") })
  );
