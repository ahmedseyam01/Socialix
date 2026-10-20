import { Avatar } from "@heroui/react";
import { asButton } from "../../utils/a11y";
import {
  formatRelativeTime,
  getNotificationIcon,
  getSenderDetails,
  getNotificationDescription,
} from "./NotificationHelpers";

export default function NotificationItem({ notificationItem, onClick }) {
  const { name: senderName, photo: senderPhoto } = getSenderDetails(notificationItem);
  const actionDescription = getNotificationDescription(notificationItem);
  const notificationStyle = getNotificationIcon(notificationItem.type || notificationItem.action);
  const isUnread = !notificationItem.isRead;

  return (
    <div
      {...asButton(onClick)}
      className={`p-4 sm:p-5 rounded-2xl border transition-all duration-200 cursor-pointer flex items-center gap-4 group relative ${
        isUnread
          ? "bg-surface border-primary/30 shadow-md shadow-green-900/5"
          : "bg-surface/80 border-line hover:bg-surface "
      }`}
    >
      {/* Glowing Unread Indicator */}
      {isUnread && (
        <span className="absolute top-4 right-4 w-2.5 h-2.5 rounded-full bg-[#10b981] shadow-lg shadow-emerald-500/50" />
      )}

      {/* Sender Avatar & Action Badge */}
      <div className="relative shrink-0">
        <Avatar
          src={senderPhoto}
          name={senderName.charAt(0)}
          className="w-12 h-12 border-2 border-surface shadow-sm"
        />
        <div
          className={`absolute -bottom-1 -right-1 w-6 h-6 rounded-full flex items-center justify-center border-2 border-surface ${notificationStyle.bgColor} ${notificationStyle.textColor}`}
        >
          <i className={`${notificationStyle.icon} text-2xs`} />
        </div>
      </div>

      {/* Text Content */}
      <div className="flex-1 min-w-0 pr-4">
        <p className="text-sm text-ink font-medium leading-snug">
          <span className="font-extrabold text-ink group-hover:text-primary-ink transition-colors">
            {senderName}
          </span>{" "}
          {actionDescription}
        </p>

        <div className="flex items-center gap-2 mt-1 text-xs font-bold text-ink-faint">
          <span>{formatRelativeTime(notificationItem.createdAt || notificationItem.date)}</span>
        </div>
      </div>

      {/* Post Image Thumbnail (If available) */}
      {notificationItem.post?.image && (
        <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0 border border-line shadow-sm hidden sm:block">
          <img
            src={notificationItem.post.image}
            alt="Post preview"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
          />
        </div>
      )}
    </div>
  );
}
