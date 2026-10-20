import { Avatar } from "@heroui/react";
import { asButton } from "../../utils/a11y";
import { formatTimeAgo } from "../../utils/timeFormat";
import { getNotificationDescription, getNotificationStyle } from "./notificationHelpers";

/** One notification row. `notification` has the shape made by api/notifications.js. */
export default function NotificationItem({ notification, onClick }) {
  const { sender, isRead, postImage, createdAt } = notification;
  const style = getNotificationStyle(notification.type);

  return (
    <div
      {...asButton(onClick)}
      className={`p-4 sm:p-5 rounded-2xl border transition-all duration-200 cursor-pointer flex items-center gap-4 group relative ${
        isRead ? "bg-surface/80 border-line hover:bg-surface" : "bg-surface border-primary/30 shadow-md shadow-green-900/5"
      }`}
    >
      {!isRead && (
        <span className="absolute top-4 right-4 w-2.5 h-2.5 rounded-full bg-[#10b981] shadow-lg shadow-emerald-500/50">
          <span className="sr-only">Unread</span>
        </span>
      )}

      <div className="relative shrink-0">
        <Avatar src={sender.photo} name={sender.name.charAt(0)} className="w-12 h-12 border-2 border-surface shadow-sm" />
        <div
          className={`absolute -bottom-1 -right-1 w-6 h-6 rounded-full flex items-center justify-center border-2 border-surface ${style.bgColor} ${style.textColor}`}
        >
          <i className={`${style.icon} text-2xs`} aria-hidden="true" />
        </div>
      </div>

      <div className="flex-1 min-w-0 pr-4">
        <p className="text-sm text-ink font-medium leading-snug">
          <span className="font-extrabold text-ink group-hover:text-primary-ink transition-colors">{sender.name}</span>{" "}
          {getNotificationDescription(notification)}
        </p>
        <p className="mt-1 text-xs font-bold text-ink-faint">{formatTimeAgo(createdAt, { suffix: true })}</p>
      </div>

      {postImage && (
        <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0 border border-line shadow-sm hidden sm:block">
          <img src={postImage} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
        </div>
      )}
    </div>
  );
}
