import { local } from "../../../utils/storage";
import { idOf } from "../../../api/normalize";

const IMAGE_IN_TEXT = /(data:image\/[a-zA-Z]+;base64,[^\s]+|https?:\/\/[^\s]+\.(?:png|jpg|jpeg|gif|webp))/;
const PLACEHOLDER_TEXTS = new Set(["", "📷photo", "photo"]);

// The API has no comment images, so images attached here are kept in this browser
const IMAGES_KEY = "comment_attached_images";

export const commentIdOf = idOf;

/** Returns false when the browser couldn't store it (e.g. storage is full) */
export function saveCommentImage(commentId, dataUrl) {
  return local.set(IMAGES_KEY, { ...local.get(IMAGES_KEY, {}), [commentId]: dataUrl });
}

/** Owner = same user id (falls back to username when the API only sends that) */
export function isCommentOwner(comment, user) {
  if (!user) return false;
  const creator = comment.commentCreator ?? comment.user;
  const creatorId = idOf(creator);
  const myId = idOf(user);
  if (creatorId && myId) return String(creatorId) === String(myId);
  return Boolean(creator?.username && creator.username === user.username);
}

/** Comment text + image. Images can come from the API, from a URL inside the text, or from this browser. */
export function parseCommentContent(comment) {
  const content = typeof comment.content === "string" ? comment.content : "";
  const localImage = local.get(IMAGES_KEY, {})[commentIdOf(comment)];
  const image = comment.image || comment.photo || localImage || content.match(IMAGE_IN_TEXT)?.[0] || null;
  const text = content.replace(IMAGE_IN_TEXT, "").trim();
  // Image-only comments are sent as invisible characters (or an old "📷 Photo" placeholder)
  const normalized = text.replace(/[\s\u200B\uFEFF\u00A0\u180E]+/g, "").toLowerCase();
  return { text: PLACEHOLDER_TEXTS.has(normalized) ? "" : text, image };
}

export function replyCountOf(comment, loadedReplies) {
  if (loadedReplies?.length) return loadedReplies.length;
  if (typeof comment.repliesCount === "number") return comment.repliesCount;
  if (typeof comment.replies === "number") return comment.replies;
  return Array.isArray(comment.replies) ? comment.replies.length : 0;
}
