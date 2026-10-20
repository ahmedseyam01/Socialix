import { readJSON } from "../../../utils/session";
import { idOf } from "../postHelpers";

const IMAGE_IN_TEXT = /(data:image\/[a-zA-Z]+;base64,[^\s]+|https?:\/\/[^\s]+\.(?:png|jpg|jpeg|gif|webp))/;
const PLACEHOLDER_TEXTS = new Set(["", "📷Photo", "photo"]);

export const commentIdOf = (comment) => comment?._id || comment?.id;

/** Owner = same user id (falls back to username when the API only sends that) */
export function isCommentOwner(comment, user) {
  if (!user) return false;
  const creator = comment.commentCreator ?? comment.user;
  const creatorId = idOf(creator);
  const myId = user._id || user.id;
  if (creatorId && myId) return String(creatorId) === String(myId);
  return Boolean(creator?.username && creator.username === user.username);
}

/**
 * Comment text + image. Images can come from the API, from a URL inside the text,
 * or from the local map CommentInput keeps (the API has no comment images).
 */
export function parseCommentContent(comment) {
  const content = typeof comment.content === "string" ? comment.content : "";
  const localImage = readJSON("comment_attached_images", {})[commentIdOf(comment)];
  const image = comment.image || comment.photo || localImage || content.match(IMAGE_IN_TEXT)?.[0] || null;
  const text = content.replace(IMAGE_IN_TEXT, "").trim();
  const normalized = text.replace(/[\s\u200B\uFEFF\u00A0\u180E]+/g, "");
  return { text: PLACEHOLDER_TEXTS.has(normalized) || PLACEHOLDER_TEXTS.has(normalized.toLowerCase()) ? "" : text, image };
}

export function replyCountOf(comment, loadedReplies) {
  if (loadedReplies?.length) return loadedReplies.length;
  if (typeof comment.repliesCount === "number") return comment.repliesCount;
  if (typeof comment.replies === "number") return comment.replies;
  return Array.isArray(comment.replies) ? comment.replies.length : 0;
}
