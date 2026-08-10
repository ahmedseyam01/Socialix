/**
 * Helper utilities for Notifications component
 */

export function formatRelativeTime(dateString) {
  if (!dateString) return "Recently";
  const date = new Date(dateString);
  const now = new Date();
  const diffInSeconds = Math.floor((now - date) / 1000);

  if (diffInSeconds < 60) return "Just now";
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
  if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`;
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function getNotificationIcon(type) {
  const normalizedType = String(type || "").toLowerCase();
  if (normalizedType.includes("like")) {
    return {
      icon: "fa-solid fa-thumbs-up",
      bgColor: "bg-blue-50 dark:bg-[#0e1a38]",
      textColor: "text-blue-500 dark:text-blue-400",
      borderColor: "border-blue-100 dark:border-blue-900/40",
    };
  }
  if (normalizedType.includes("comment")) {
    return {
      icon: "fa-solid fa-comment",
      bgColor: "bg-emerald-50 dark:bg-[#052317]",
      textColor: "text-[#016630] dark:text-[#10b981]",
      borderColor: "border-emerald-100 dark:border-[#07422b]",
    };
  }
  if (normalizedType.includes("follow")) {
    return {
      icon: "fa-solid fa-user-plus",
      bgColor: "bg-purple-50 dark:bg-[#1a1233]",
      textColor: "text-purple-500 dark:text-purple-400",
      borderColor: "border-purple-100 dark:border-purple-900/40",
    };
  }
  return {
    icon: "fa-solid fa-bell",
    bgColor: "bg-amber-50 dark:bg-[#261c0a]",
    textColor: "text-amber-500 dark:text-amber-400",
    borderColor: "border-amber-100 dark:border-amber-900/40",
  };
}

export function getSenderDetails(item) {
  const senderObj =
    item.sender ||
    item.user ||
    item.actor ||
    item.from ||
    item.fromUser ||
    item.author ||
    item.createdBy ||
    item.created_by ||
    item.entity ||
    {};

  let name =
    senderObj.name ||
    senderObj.username ||
    item.senderName ||
    item.userName ||
    item.actorName ||
    item.name ||
    item.username ||
    "";

  if (!name && typeof senderObj === "string") {
    name = senderObj;
  }

  let photo =
    senderObj.photo ||
    senderObj.profilePhoto ||
    senderObj.avatar ||
    item.senderPhoto ||
    item.userPhoto ||
    item.photo ||
    "";

  if (!name) name = "Someone";

  const userId = senderObj._id || senderObj.id || item.userId || item.actorId;

  return { name, photo, userId };
}

export function getNotificationDescription(item) {
  const directMessage = String(
    item.content || item.message || item.text || item.title || item.description || ""
  );

  const isGeneric =
    !directMessage ||
    directMessage.toLowerCase().includes("interacted with your profile") ||
    directMessage.toLowerCase().includes("interacted with your post");

  if (!isGeneric) {
    return directMessage;
  }

  const rawType = String(
    item.type ||
    item.action ||
    item.eventType ||
    item.notificationType ||
    item.kind ||
    item.event ||
    ""
  ).toLowerCase();

  const hasComment = Boolean(item.comment || item.commentId || item.commentText);

  if (rawType.includes("comment_like") || (rawType.includes("like") && hasComment)) {
    return "liked your comment";
  }
  if (rawType.includes("post_like") || rawType.includes("like_post") || rawType.includes("like")) {
    return "liked your post";
  }
  if (rawType.includes("comment")) {
    return item.commentText ? `commented: "${item.commentText}"` : "commented on your post";
  }
  if (rawType.includes("follow")) {
    return "started following you";
  }
  if (rawType.includes("share")) {
    return "shared your post";
  }
  if (rawType.includes("tag") || rawType.includes("mention")) {
    return "mentioned you in a post";
  }

  return "liked your post";
}
