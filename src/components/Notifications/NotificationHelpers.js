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

export function getSenderDetails(notificationItem) {
  const senderProfile =
    notificationItem.sender ||
    notificationItem.user ||
    notificationItem.actor ||
    notificationItem.from ||
    notificationItem.fromUser ||
    notificationItem.author ||
    notificationItem.createdBy ||
    notificationItem.created_by ||
    notificationItem.entity ||
    {};

  let senderName =
    senderProfile.name ||
    senderProfile.username ||
    notificationItem.senderName ||
    notificationItem.userName ||
    notificationItem.actorName ||
    notificationItem.name ||
    notificationItem.username ||
    "";

  if (!senderName && typeof senderProfile === "string") {
    senderName = senderProfile;
  }

  let senderPhotoUrl =
    senderProfile.photo ||
    senderProfile.profilePhoto ||
    senderProfile.avatar ||
    notificationItem.senderPhoto ||
    notificationItem.userPhoto ||
    notificationItem.photo ||
    "";

  if (!senderName) senderName = "Someone";

  const senderId = senderProfile._id || senderProfile.id || notificationItem.userId || notificationItem.actorId;

  return { name: senderName, photo: senderPhotoUrl, userId: senderId };
}

export function getNotificationDescription(notificationItem) {
  const directNotificationMessage = String(
    notificationItem.content || notificationItem.message || notificationItem.text || notificationItem.title || notificationItem.description || ""
  );

  const isGenericMessage =
    !directNotificationMessage ||
    directNotificationMessage.toLowerCase().includes("interacted with your profile") ||
    directNotificationMessage.toLowerCase().includes("interacted with your post");

  if (!isGenericMessage) {
    return directNotificationMessage;
  }

  const notificationActionType = String(
    notificationItem.type ||
    notificationItem.action ||
    notificationItem.eventType ||
    notificationItem.notificationType ||
    notificationItem.kind ||
    notificationItem.event ||
    ""
  ).toLowerCase();

  const hasAssociatedComment = Boolean(notificationItem.comment || notificationItem.commentId || notificationItem.commentText);

  if (notificationActionType.includes("comment_like") || (notificationActionType.includes("like") && hasAssociatedComment)) {
    return "liked your comment";
  }
  if (notificationActionType.includes("post_like") || notificationActionType.includes("like_post") || notificationActionType.includes("like")) {
    return "liked your post";
  }
  if (notificationActionType.includes("comment")) {
    return notificationItem.commentText ? `commented: "${notificationItem.commentText}"` : "commented on your post";
  }
  if (notificationActionType.includes("follow")) {
    return "started following you";
  }
  if (notificationActionType.includes("share")) {
    return "shared your post";
  }
  if (notificationActionType.includes("tag") || notificationActionType.includes("mention")) {
    return "mentioned you in a post";
  }

  return "liked your post";
}
