// Display helpers for notifications. They read the fixed shape made by api/notifications.js.

const STYLES = {
  like: {
    icon: "fa-solid fa-thumbs-up",
    bgColor: "bg-blue-50 dark:bg-[#0e1a38]",
    textColor: "text-blue-500 dark:text-blue-400",
  },
  comment: {
    icon: "fa-solid fa-comment",
    bgColor: "bg-primary-soft",
    textColor: "text-primary-ink",
  },
  follow: {
    icon: "fa-solid fa-user-plus",
    bgColor: "bg-purple-50 dark:bg-[#1a1233]",
    textColor: "text-purple-500 dark:text-purple-400",
  },
  other: {
    icon: "fa-solid fa-bell",
    bgColor: "bg-amber-50 dark:bg-[#261c0a]",
    textColor: "text-amber-500 dark:text-amber-400",
  },
};

/** "like" | "comment" | "follow" | "other" — also used by the filter tabs */
export function categoryOf(type = "") {
  return ["like", "comment", "follow"].find((category) => type.includes(category)) ?? "other";
}

export const getNotificationStyle = (type) => STYLES[categoryOf(type)];

// The server sometimes sends a vague message; in that case describe the action ourselves
const GENERIC_MESSAGE = /interacted with your (profile|post)/i;

export function getNotificationDescription({ message, type, isAboutComment, commentText }) {
  if (message && !GENERIC_MESSAGE.test(message)) return message;

  if (type.includes("like")) return isAboutComment || type.includes("comment") ? "liked your comment" : "liked your post";
  if (type.includes("comment")) return commentText ? `commented: "${commentText}"` : "commented on your post";
  if (type.includes("follow")) return "started following you";
  if (type.includes("share")) return "shared your post";
  if (type.includes("tag") || type.includes("mention")) return "mentioned you in a post";
  return "interacted with your post";
}
