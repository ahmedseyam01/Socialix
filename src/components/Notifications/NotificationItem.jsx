import React from "react";
import { Avatar } from "@heroui/react";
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
      onClick={onClick}
      className={`p-4 sm:p-5 rounded-2xl border transition-all duration-200 cursor-pointer flex items-center gap-4 group relative ${
        isUnread
          ? "bg-white dark:bg-[#0c1021] border-[#016630]/30 dark:border-[#10b981]/30 shadow-md shadow-green-900/5"
          : "bg-white/80 dark:bg-[#0c1021]/80 border-gray-100 dark:border-[#161b36] hover:bg-white dark:hover:bg-[#12172e]"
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
          className="w-12 h-12 border-2 border-white dark:border-[#0c1021] shadow-sm"
        />
        <div
          className={`absolute -bottom-1 -right-1 w-6 h-6 rounded-full flex items-center justify-center border-2 border-white dark:border-[#0c1021] ${notificationStyle.bgColor} ${notificationStyle.textColor}`}
        >
          <i className={`${notificationStyle.icon} text-[10px]`} />
        </div>
      </div>

      {/* Text Content */}
      <div className="flex-1 min-w-0 pr-4">
        <p className="text-sm text-slate-800 dark:text-slate-200 font-medium leading-snug">
          <span className="font-extrabold text-slate-900 dark:text-white group-hover:text-[#016630] dark:group-hover:text-emerald-400 transition-colors">
            {senderName}
          </span>{" "}
          {actionDescription}
        </p>

        <div className="flex items-center gap-2 mt-1 text-[11px] font-bold text-slate-400">
          <span>{formatRelativeTime(notificationItem.createdAt || notificationItem.date)}</span>
        </div>
      </div>

      {/* Post Image Thumbnail (If available) */}
      {notificationItem.post?.image && (
        <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0 border border-gray-100 dark:border-[#161b36] shadow-sm hidden sm:block">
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
