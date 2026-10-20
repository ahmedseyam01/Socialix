import api, { request, requestFirstExistingRoute } from "./client";
import { idOf, listFrom, valueFrom } from "./normalize";

// Dispatched on window when read state changes, so the navbar badge re-fetches the count
export const READ_STATE_EVENT = "notifications_read_updated";

const firstOf = (...values) => values.find((value) => value !== undefined && value !== null && value !== "");

/** A post id, whether `value` is the id itself or a post object */
const postIdOf = (value) => (typeof value === "string" ? value : idOf(value));

/**
 * One notification in a fixed shape. The API has used many field names over time
 * (sender/actor/user, post/postId/targetPost, ...) — they're all resolved here:
 * { id, type, isRead, sender: { id, name, photo }, postId, postImage, message, commentText, isAboutComment, createdAt }
 */
export function toNotification(raw) {
  const senderSource = firstOf(raw.sender, raw.actor, raw.user, raw.from, raw.fromUser, raw.author, raw.createdBy) ?? {};
  const sender = typeof senderSource === "string" ? { _id: senderSource } : senderSource;
  const entityIsPost = (type) => !type || String(type).toLowerCase().includes("post");

  return {
    id: idOf(raw),
    type: String(firstOf(raw.type, raw.action, raw.eventType, raw.notificationType) ?? "").toLowerCase(),
    isRead: Boolean(raw.isRead || raw.read),
    sender: {
      id: firstOf(idOf(sender), raw.userId, raw.actorId, raw.senderId) ?? null,
      name: firstOf(sender.name, sender.username, raw.senderName, raw.userName) ?? "Someone",
      photo: firstOf(sender.photo, sender.avatar, raw.senderPhoto) ?? "",
    },
    postId:
      firstOf(
        postIdOf(raw.post),
        raw.postId,
        postIdOf(raw.comment?.post),
        raw.comment?.postId,
        postIdOf(raw.targetPost),
        raw.targetPostId,
        entityIsPost(raw.entityType) ? raw.entityId : undefined
      ) ?? null,
    postImage: raw.post?.image ?? null,
    message: String(firstOf(raw.content, raw.message, raw.text, raw.title) ?? ""),
    commentText: raw.commentText ?? null,
    isAboutComment: Boolean(raw.comment || raw.commentId || raw.commentText),
    createdAt: firstOf(raw.createdAt, raw.date) ?? null,
  };
}

export const getNotifications = ({ page = 1, limit = 20 } = {}) =>
  request(
    () => api.get("/notifications", { params: { page, limit } }),
    (body) => ({ notifications: listFrom(body, "notifications").map(toNotification) })
  );

// Falls back to the alternative route only if the first one doesn't exist (404),
// and reports a real failure instead of pretending it succeeded.
export const markNotificationRead = (notificationId) =>
  requestFirstExistingRoute([
    () => api.patch(`/notifications/${notificationId}/read`, {}),
    () => api.patch("/notifications/read", { notificationId }),
  ]);

export const markAllNotificationsRead = () =>
  requestFirstExistingRoute([() => api.patch("/notifications/read-all", {}), () => api.put("/notifications/read-all", {})]);

/** The unread count, or null if it couldn't be fetched */
export async function getUnreadCount() {
  const result = await request(
    () => api.get("/notifications/unread-count"),
    (body) => ({ count: typeof body === "number" ? body : valueFrom(body, "number", "unreadCount", "count") })
  );
  return result.success && typeof result.count === "number" ? result.count : null;
}
