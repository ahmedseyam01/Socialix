import { useState, useEffect } from "react";
import Button from "../ui/Button";
import { useNavigate } from "react-router-dom";
import { Skeleton } from "@heroui/react";
import {
  fetchNotificationsApi,
  markNotificationAsReadApi,
  markAllNotificationsAsReadApi,
} from "../../api/notifications";
import NotificationItem from "./NotificationItem";

export default function Notifications() {
  const navigate = useNavigate();
  const [notificationsList, setNotificationsList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const PAGE_SIZE = 20;

  // Normalize the different response shapes the API may return
  const extractNotifications = (response) => {
    if (Array.isArray(response)) return response;
    if (response?.notifications) return response.notifications;
    if (response?.data?.notifications) return response.data.notifications;
    return Array.isArray(response?.data) ? response.data : [];
  };

  const normalize = (items) => items.map((item) => ({ ...item, isRead: Boolean(item.isRead || item.read) }));

  const loadMoreNotifications = async (targetPage) => {
    const fetchedItems = extractNotifications(await fetchNotificationsApi({ page: targetPage, limit: PAGE_SIZE }));
    setNotificationsList((prev) => [...prev, ...normalize(fetchedItems)]);
    setHasMore(fetchedItems.length >= PAGE_SIZE);
  };

  useEffect(() => {
    window.scrollTo(0, 0);
    let ignore = false;
    fetchNotificationsApi({ page: 1, limit: PAGE_SIZE }).then((response) => {
      if (ignore) return;
      const fetchedItems = extractNotifications(response);
      setNotificationsList(normalize(fetchedItems));
      setHasMore(fetchedItems.length >= PAGE_SIZE);
      setIsLoading(false);
    });
    return () => {
      ignore = true;
    };
  }, []);

  // Tell the navbar badge to re-fetch the unread count from the server
  const notifyReadStateChanged = () => window.dispatchEvent(new Event("notifications_read_updated"));

  const setReadState = (targetId, isRead) =>
    setNotificationsList((prev) =>
      prev.map((item) => ((item._id || item.id) === targetId ? { ...item, isRead } : item))
    );

  // Handle Mark Single Notification As Read (optimistic, rolled back if the API fails)
  const handleMarkAsRead = async (notificationItem) => {
    const targetId = notificationItem._id || notificationItem.id;
    if (!targetId || notificationItem.isRead) return;

    setReadState(targetId, true);
    const response = await markNotificationAsReadApi(targetId);
    if (response?.success === false) {
      console.warn("Could not mark notification as read:", response.message);
      setReadState(targetId, false);
    }
    notifyReadStateChanged();
  };

  // Extract Target Post ID from notification item regardless of API structure
  const extractTargetPostId = (item) => {
    if (!item) return null;

    if (typeof item.post === "string" && item.post) return item.post;
    if (item.post?._id) return item.post._id;
    if (item.post?.id) return item.post.id;
    if (item.postId) return item.postId;
    if (item.post_id) return item.post_id;

    if (typeof item.comment?.post === "string" && item.comment.post) return item.comment.post;
    if (item.comment?.post?._id) return item.comment.post._id;
    if (item.comment?.post?.id) return item.comment.post.id;
    if (item.comment?.postId) return item.comment.postId;
    if (item.comment?.post_id) return item.comment.post_id;

    if (item.targetPostId) return item.targetPostId;
    if (typeof item.targetPost === "string") return item.targetPost;
    if (item.targetPost?._id) return item.targetPost._id;

    if (item.entityId && (String(item.entityType || "").toLowerCase().includes("post") || !item.entityType)) return item.entityId;
    if (item.targetId && (String(item.targetType || "").toLowerCase().includes("post") || !item.targetType)) return item.targetId;

    return null;
  };

  // Extract Sender User ID
  const extractSenderUserId = (item) => {
    if (!item) return null;
    if (typeof item.sender === "string" && item.sender) return item.sender;
    if (item.sender?._id) return item.sender._id;
    if (item.sender?.id) return item.sender.id;
    if (item.userId) return item.userId;
    if (item.user?._id) return item.user._id;
    if (item.actorId) return item.actorId;
    if (item.actor?._id) return item.actor._id;
    return null;
  };

  // Handle Notification Item Click (Navigates directly to the target post)
  const handleItemClick = (notificationItem) => {
    handleMarkAsRead(notificationItem);

    const targetPostId = extractTargetPostId(notificationItem);
    const targetUserId = extractSenderUserId(notificationItem);

    if (targetPostId) {
      navigate(`/post/${targetPostId}`);
    } else if (targetUserId) {
      navigate(`/profile/${targetUserId}`);
    }
  };

  // Handle Mark All Read (optimistic, rolled back if the API fails)
  const handleMarkAllRead = async () => {
    const previousList = notificationsList;
    setNotificationsList((prev) => prev.map((item) => ({ ...item, isRead: true })));
    const response = await markAllNotificationsAsReadApi();
    if (response?.success === false) {
      console.warn("Could not mark all notifications as read:", response.message);
      setNotificationsList(previousList);
    }
    notifyReadStateChanged();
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
    <div className="min-h-screen bg-page pt-2 pb-12 px-4 sm:px-6 transition-colors">
      <div className="max-w-4xl mx-auto">
        {/* ── Breadcrumb Navigation ── */}
        <div className="flex items-center gap-2 mb-4 text-ink-faint font-extrabold text-xs tracking-tight">
          <button
            onClick={() => navigate(-1)}
            className="hover:text-ink transition-colors flex items-center gap-1.5 cursor-pointer bg-transparent border-none p-0 text-ink-faint"
          >
            <i className="fa-solid fa-arrow-left text-2xs" /> Back
          </button>
          <span className="text-slate-300">/</span>
          <span className="text-primary-ink flex items-center gap-1.5 uppercase tracking-wide font-black">
            <i className="fa-regular fa-bell text-xs" /> Notifications
          </span>
        </div>

        {/* ── Header Banner ── */}
        <div className="bg-surface rounded-3xl p-6 md:p-8 border border-line shadow-sm mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-primary-soft text-primary-ink flex items-center justify-center text-2xl shadow-sm border border-transparent">
              <i className="fa-regular fa-bell" />
            </div>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl sm:text-3xl font-black text-ink tracking-tight">
                  Notifications
                </h1>
                {unreadCount > 0 && (
                  <span className="bg-red-500 text-white text-xs font-black px-2.5 py-0.5 rounded-full shadow-sm animate-pulse">
                    {unreadCount} new
                  </span>
                )}
              </div>
              <p className="text-ink-faint text-sm font-bold mt-0.5">
                Stay updated on likes, comments, and interactions across Socialix
              </p>
            </div>
          </div>

          {unreadCount > 0 && (
            <button
              onClick={handleMarkAllRead}
              className="self-start sm:self-center text-xs font-black text-primary-ink bg-primary-soft hover:bg-primary-soft px-4 py-2.5 rounded-xl transition-all cursor-pointer border border-transparent shrink-0"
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
                    ? "bg-primary text-white shadow-md shadow-primary/20"
                    : "bg-surface text-ink-muted border border-line hover:text-ink "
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
                className="bg-surface p-5 rounded-2xl border border-line flex items-center gap-4 animate-pulse"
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
                <Button
                  size="lg"
                  icon="fa-solid fa-rotate-right"
                  onClick={() => {
                    const nextPage = page + 1;
                    setPage(nextPage);
                    loadMoreNotifications(nextPage);
                  }}
                >
                  Load More Notifications
                </Button>
              </div>
            )}
          </div>
        ) : (
          /* Empty Notifications State */
          <div className="bg-surface rounded-3xl p-12 text-center border border-line shadow-sm">
            <div className="w-16 h-16 bg-primary-soft text-primary-ink rounded-full flex items-center justify-center mx-auto mb-4 border border-transparent">
              <i className="fa-regular fa-bell-slash text-2xl" />
            </div>
            <h3 className="text-xl font-extrabold text-ink mb-2 tracking-tight">
              No Notifications Yet
            </h3>
            <p className="text-ink-faint font-bold text-sm max-w-sm mx-auto">
              When people like your posts, comment, or interact with you on Socialix, you&apos;ll see it here!
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
