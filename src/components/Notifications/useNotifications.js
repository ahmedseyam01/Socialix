import { useState } from "react";
import * as notificationsApi from "../../api/notifications";
import useApiQuery from "../../hooks/useApiQuery";
import { useToast } from "../ui/toastContext";

const PAGE_SIZE = 20;

const notifyReadStateChanged = () => window.dispatchEvent(new Event(notificationsApi.READ_STATE_EVENT));

const toPage = (result, page) => ({ items: result.notifications, page, hasMore: result.notifications.length >= PAGE_SIZE });

/** Notifications list: paged loading + marking as read (optimistic, rolled back on failure). */
export default function useNotifications() {
  const toast = useToast();
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const { data, setData, isLoading, error, reload } = useApiQuery(
    () => notificationsApi.getNotifications({ page: 1, limit: PAGE_SIZE }),
    (result) => toPage(result, 1),
    []
  );
  const items = data?.items ?? [];

  const setItems = (update) => setData((current) => ({ ...current, items: update(current.items) }));
  const setRead = (id, isRead) => setItems((list) => list.map((item) => (item.id === id ? { ...item, isRead } : item)));

  const loadMore = async () => {
    setIsLoadingMore(true);
    const nextPage = data.page + 1;
    const result = await notificationsApi.getNotifications({ page: nextPage, limit: PAGE_SIZE });
    setIsLoadingMore(false);
    if (!result.success) {
      toast.error(result.message || "Couldn't load more notifications.");
      return;
    }
    setData((current) => {
      const next = toPage(result, nextPage);
      return { ...next, items: [...current.items, ...next.items] };
    });
  };

  const markRead = async (notification) => {
    if (!notification.id || notification.isRead) return;
    setRead(notification.id, true);
    const result = await notificationsApi.markNotificationRead(notification.id);
    if (!result.success) setRead(notification.id, false);
    notifyReadStateChanged();
  };

  const markAllRead = async () => {
    const previous = items;
    setItems((list) => list.map((item) => ({ ...item, isRead: true })));
    const result = await notificationsApi.markAllNotificationsRead();
    if (!result.success) {
      setItems(() => previous);
      toast.error(result.message || "Couldn't mark notifications as read.");
    }
    notifyReadStateChanged();
  };

  return {
    items,
    isLoading,
    error,
    reload,
    hasMore: Boolean(data?.hasMore),
    isLoadingMore,
    loadMore,
    markRead,
    markAllRead,
  };
}
