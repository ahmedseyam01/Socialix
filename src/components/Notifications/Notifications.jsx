import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Skeleton } from "@heroui/react";
import {
  fetchNotificationsApi,
  markNotificationAsReadApi,
  markAllNotificationsAsReadApi,
} from "./NotificationsApi";
import NotificationItem from "./NotificationItem";

export default function Notifications() {
  const navigate = useNavigate();
  const [notificationsList, setNotificationsList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  // Load Notifications
  const loadNotificationsData = async (targetPage = 1, append = false) => {
    if (!append) setIsLoading(true);
    const response = await fetchNotificationsApi({
      page: targetPage,
      limit: 20,
    });

    let fetchedItems = [];
    if (Array.isArray(response)) {
      fetchedItems = response;
    } else if (response?.notifications) {
      fetchedItems = response.notifications;
    } else if (response?.data?.notifications) {
      fetchedItems = response.data.notifications;
    } else if (response?.data) {
      fetchedItems = Array.isArray(response.data) ? response.data : [];
    }

    let savedReadIds = new Set();
    try {
      savedReadIds = new Set(JSON.parse(localStorage.getItem("read_notifications_ids") || "[]"));
    } catch (e) {}
    const isAllRead = localStorage.getItem("all_notifications_marked_read") === "true";

    const processedItems = fetchedItems.map((item) => {
      const itemId = item._id || item.id;
      const isRead = isAllRead || (itemId && savedReadIds.has(itemId)) || item.isRead || item.read || false;
      return {
        ...item,
        isRead: Boolean(isRead),
      };
    });

    if (append) {
      setNotificationsList((prev) => [...prev, ...processedItems]);
    } else {
      setNotificationsList(processedItems);
    }

    setHasMore(fetchedItems.length >= 15);
    setIsLoading(false);
  };

  useEffect(() => {
    window.scrollTo(0, 0);
    loadNotificationsData(1, false);
  }, []);

  // Handle Mark Single Notification As Read
  const handleMarkAsRead = async (notificationItem) => {
    const targetId = notificationItem._id || notificationItem.id;

    setNotificationsList((prev) =>
      prev.map((item) => {
        const id = item._id || item.id;
        return (id === targetId || item === notificationItem) ? { ...item, isRead: true } : item;
      })
    );

    try {
      const savedReadIds = JSON.parse(localStorage.getItem("read_notifications_ids") || "[]");
      if (targetId && !savedReadIds.includes(targetId)) {
        savedReadIds.push(targetId);
        localStorage.setItem("read_notifications_ids", JSON.stringify(savedReadIds));
      }
    } catch (e) {}

    window.dispatchEvent(new Event("notifications_read_updated"));
    if (targetId) {
      await markNotificationAsReadApi(targetId);
    }
  };

  // Handle Notification Item Click
  const handleItemClick = (notificationItem) => {
    handleMarkAsRead(notificationItem);

    if (notificationItem.post?._id || notificationItem.postId) {
      const targetPostId = notificationItem.post?._id || notificationItem.postId;
      navigate(`/post/${targetPostId}`);
    } else if (notificationItem.sender?._id || notificationItem.userId) {
      const targetUserId = notificationItem.sender?._id || notificationItem.userId;
      navigate(`/profile/${targetUserId}`);
    }
  };

  // Handle Mark All Read
  const handleMarkAllRead = async () => {
    setNotificationsList((prev) => prev.map((item) => ({ ...item, isRead: true })));

    try {
      const allIds = notificationsList.map((item) => item._id || item.id).filter(Boolean);
      const savedReadIds = JSON.parse(localStorage.getItem("read_notifications_ids") || "[]");
      const merged = Array.from(new Set([...savedReadIds, ...allIds]));
      localStorage.setItem("read_notifications_ids", JSON.stringify(merged));
      localStorage.setItem("all_notifications_marked_read", "true");
    } catch (e) {}

    window.dispatchEvent(new Event("notifications_read_updated"));
    await markAllNotificationsAsReadApi();
  };

  // Filtered Notifications
  const filteredNotifications = notificationsList.filter((item) => {
    if (activeFilter === "unread") return !item.isRead;
    if (activeFilter === "like") return String(item.type || "").toLowerCase().includes("like");
    if (activeFilter === "comment") return String(item.type || "").toLowerCase().includes("comment");
    if (activeFilter === "follow") return String(item.type || "").toLowerCase().includes("follow");
    return true;
  });

  const unreadCount = notificationsList.filter((item) => !item.isRead).length;

  return (
    <div className="min-h-screen bg-[#f1f5f9] dark:bg-[#050511] pt-2 pb-12 px-4 sm:px-6 transition-colors">
      <div className="max-w-4xl mx-auto">
        {/* ── Breadcrumb Navigation ── */}
        <div className="flex items-center gap-2 mb-4 text-slate-400 font-extrabold text-[12px] tracking-tight">
          <button
            onClick={() => navigate(-1)}
            className="hover:text-slate-800 dark:hover:text-white transition-colors flex items-center gap-1.5 cursor-pointer bg-transparent border-none p-0 text-slate-400"
          >
            <i className="fa-solid fa-arrow-left text-[10px]" /> Back
          </button>
          <span className="text-slate-300 dark:text-slate-700">/</span>
          <span className="text-[#016630] dark:text-emerald-400 flex items-center gap-1.5 uppercase tracking-wide font-black">
            <i className="fa-regular fa-bell text-[11px]" /> Notifications
          </span>
        </div>

        {/* ── Header Banner ── */}
        <div className="bg-white dark:bg-[#0c1021] rounded-3xl p-6 md:p-8 border border-gray-100 dark:border-[#161b36] shadow-sm mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-emerald-50 dark:bg-[#052317] text-[#016630] dark:text-[#10b981] flex items-center justify-center text-2xl shadow-sm border border-transparent dark:border-[#07422b]">
              <i className="fa-regular fa-bell" />
            </div>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
                  Notifications
                </h1>
                {unreadCount > 0 && (
                  <span className="bg-red-500 text-white text-xs font-black px-2.5 py-0.5 rounded-full shadow-sm animate-pulse">
                    {unreadCount} new
                  </span>
                )}
              </div>
              <p className="text-slate-400 text-sm font-bold mt-0.5">
                Stay updated on likes, comments, and interactions across Socialix
              </p>
            </div>
          </div>

          {unreadCount > 0 && (
            <button
              onClick={handleMarkAllRead}
              className="self-start sm:self-center text-xs font-black text-[#016630] dark:text-emerald-400 bg-emerald-50 dark:bg-[#052317] hover:bg-emerald-100 dark:hover:bg-[#093e28] px-4 py-2.5 rounded-xl transition-all cursor-pointer border border-transparent dark:border-[#07422b] shrink-0"
            >
              <i className="fa-solid fa-check-double mr-1.5" /> Mark all read
            </button>
          )}
        </div>

        {/* ── Filter Tabs ── */}
        <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-6 no-scrollbar">
          {[
            { key: "all", label: "All", icon: "fa-solid fa-list-ul" },
            { key: "unread", label: "Unread", icon: "fa-regular fa-circle-dot" },
            { key: "like", label: "Likes", icon: "fa-regular fa-thumbs-up" },
            { key: "comment", label: "Comments", icon: "fa-regular fa-comment" },
            { key: "follow", label: "Follows", icon: "fa-regular fa-user" },
          ].map((tab) => {
            const isActive = activeFilter === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveFilter(tab.key)}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl font-extrabold text-xs transition-all cursor-pointer shrink-0 ${
                  isActive
                    ? "bg-[#016630] text-white shadow-md shadow-[#016630]/20"
                    : "bg-white dark:bg-[#0c1021] text-slate-500 dark:text-slate-400 border border-gray-100 dark:border-[#161b36] hover:text-slate-800 dark:hover:text-white"
                }`}
              >
                <i className={`${tab.icon} text-xs`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* ── Notifications Feed ── */}
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className="bg-white dark:bg-[#0c1021] p-5 rounded-2xl border border-gray-100 dark:border-[#161b36] flex items-center gap-4 animate-pulse"
              >
                <Skeleton className="w-12 h-12 rounded-full shrink-0" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-2/3 rounded-lg" />
                  <Skeleton className="h-3 w-1/3 rounded-lg" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredNotifications.length > 0 ? (
          <div className="space-y-3">
            {filteredNotifications.map((notificationItem) => (
              <NotificationItem
                key={notificationItem._id || notificationItem.id}
                notificationItem={notificationItem}
                onClick={() => handleItemClick(notificationItem)}
              />
            ))}

            {hasMore && (
              <div className="text-center pt-4">
                <button
                  onClick={() => {
                    const nextPage = page + 1;
                    setPage(nextPage);
                    loadNotificationsData(nextPage, true);
                  }}
                  style={{ backgroundColor: "#016630" }}
                  className="text-white font-bold px-8 py-3 rounded-xl transition-all hover:opacity-90 shadow-lg cursor-pointer border-none"
                >
                  <i className="fa-solid fa-rotate-right mr-2 text-sm" />
                  Load More Notifications
                </button>
              </div>
            )}
          </div>
        ) : (
          /* Empty Notifications State */
          <div className="bg-white dark:bg-[#0c1021] rounded-3xl p-12 text-center border border-gray-100 dark:border-[#161b36] shadow-sm">
            <div className="w-16 h-16 bg-emerald-50 dark:bg-[#052317] text-[#016630] dark:text-[#10b981] rounded-full flex items-center justify-center mx-auto mb-4 border border-transparent dark:border-[#07422b]">
              <i className="fa-regular fa-bell-slash text-2xl" />
            </div>
            <h3 className="text-xl font-extrabold text-slate-800 dark:text-white mb-2 tracking-tight">
              No Notifications Yet
            </h3>
            <p className="text-slate-400 font-bold text-sm max-w-sm mx-auto">
              When people like your posts, comment, or interact with you on Socialix, you&apos;ll see it here!
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
