import { useState } from "react";
import useScrollToTop from "../../hooks/useScrollToTop";
import { useNavigate } from "react-router-dom";
import { Skeleton } from "@heroui/react";
import Button from "../ui/Button";
import ErrorState from "../ui/ErrorState";
import EmptyState from "../ui/EmptyState";
import NotificationItem from "./NotificationItem";
import useNotifications from "./useNotifications";

const FILTERS = [
  { key: "all", label: "All", icon: "fa-solid fa-list-ul" },
  { key: "unread", label: "Unread", icon: "fa-regular fa-circle-dot" },
  { key: "like", label: "Likes", icon: "fa-regular fa-thumbs-up" },
  { key: "comment", label: "Comments", icon: "fa-regular fa-comment" },
  { key: "follow", label: "Follows", icon: "fa-regular fa-user" },
];

const matchesFilter = (notification, filter) => {
  if (filter === "all") return true;
  if (filter === "unread") return !notification.isRead;
  return notification.type.includes(filter);
};

export default function Notifications() {
  const navigate = useNavigate();
  const [activeFilter, setActiveFilter] = useState("all");
  const { items, isLoading, error, reload, hasMore, isLoadingMore, loadMore, markRead, markAllRead } = useNotifications();

  useScrollToTop();

  const visibleItems = items.filter((item) => matchesFilter(item, activeFilter));
  const unreadCount = items.filter((item) => !item.isRead).length;

  // Open what the notification is about: the post, else the person who sent it
  const handleOpen = (notification) => {
    markRead(notification);
    if (notification.postId) navigate(`/post/${notification.postId}`);
    else if (notification.sender.id) navigate(`/profile/${notification.sender.id}`);
  };

  return (
    <div className="min-h-screen bg-page pt-2 pb-12 px-4 sm:px-6 transition-colors">
      <div className="max-w-4xl mx-auto">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 mb-4 text-ink-faint font-extrabold text-xs tracking-tight">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="hover:text-ink transition-colors flex items-center gap-1.5 cursor-pointer bg-transparent border-none p-0 text-ink-faint"
          >
            <i className="fa-solid fa-arrow-left text-2xs" aria-hidden="true" /> Back
          </button>
          <span className="text-ink-faint" aria-hidden="true">/</span>
          <span className="text-primary-ink flex items-center gap-1.5 uppercase tracking-wide font-black">
            <i className="fa-regular fa-bell text-xs" aria-hidden="true" /> Notifications
          </span>
        </nav>

        <div className="bg-surface rounded-3xl p-6 md:p-8 border border-line shadow-sm mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-primary-soft text-primary-ink flex items-center justify-center text-2xl shadow-sm">
              <i className="fa-regular fa-bell" aria-hidden="true" />
            </div>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl sm:text-3xl font-black text-ink tracking-tight">Notifications</h1>
                {unreadCount > 0 && (
                  <span className="bg-red-500 text-white text-xs font-black px-2.5 py-0.5 rounded-full shadow-sm">{unreadCount} new</span>
                )}
              </div>
              <p className="text-ink-faint text-sm font-bold mt-0.5">Stay updated on likes, comments, and interactions across Socialix</p>
            </div>
          </div>

          {unreadCount > 0 && (
            <Button variant="secondary" size="sm" icon="fa-solid fa-check-double" className="self-start sm:self-center shrink-0" onClick={markAllRead}>
              Mark all read
            </Button>
          )}
        </div>

        <div role="tablist" aria-label="Filter notifications" className="flex items-center gap-2 overflow-x-auto pb-3 mb-6 no-scrollbar">
          {FILTERS.map((filter) => {
            const isActive = activeFilter === filter.key;
            return (
              <button
                key={filter.key}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveFilter(filter.key)}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl font-extrabold text-xs transition-all cursor-pointer shrink-0 ${
                  isActive ? "bg-primary text-white shadow-md shadow-primary/20 border-0" : "bg-surface text-ink-muted border border-line hover:text-ink"
                }`}
              >
                <i className={`${filter.icon} text-xs`} aria-hidden="true" />
                <span>{filter.label}</span>
              </button>
            );
          })}
        </div>

        {isLoading ? (
          <div className="space-y-3" role="status" aria-label="Loading notifications">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="bg-surface p-5 rounded-2xl border border-line flex items-center gap-4">
                <Skeleton className="w-12 h-12 rounded-full shrink-0" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-2/3 rounded-lg" />
                  <Skeleton className="h-3 w-1/3 rounded-lg" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <ErrorState message={error} onRetry={reload} />
        ) : visibleItems.length > 0 ? (
          <div className="space-y-3">
            {visibleItems.map((notification) => (
              <NotificationItem key={notification.id} notification={notification} onClick={() => handleOpen(notification)} />
            ))}

            {hasMore && (
              <div className="text-center pt-4">
                <Button size="lg" icon="fa-solid fa-rotate-right" isLoading={isLoadingMore} onClick={loadMore}>
                  Load More Notifications
                </Button>
              </div>
            )}
          </div>
        ) : (
          <EmptyState
            icon="fa-regular fa-bell-slash"
            title={activeFilter === "all" ? "No Notifications Yet" : "Nothing here"}
            text={
              activeFilter === "all"
                ? "When people like your posts, comment, or interact with you on Socialix, you'll see it here!"
                : "No notifications match this filter."
            }
          />
        )}
      </div>
    </div>
  );
}
