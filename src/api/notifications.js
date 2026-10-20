import api, { toErrorResult, requestFirstExistingRoute } from "./client";

export async function fetchNotificationsApi({ unread, page = 1, limit = 20 } = {}) {
  const params = { page, limit };
  if (unread !== undefined && unread !== null && unread !== "") params.unread = String(unread);
  try {
    const { data } = await api.get("/notifications", { params });
    return data;
  } catch (err) {
    return toErrorResult(err);
  }
}

// Falls back to the alternative route only if the first one doesn't exist (404),
// and reports a real failure instead of pretending it succeeded.
export const markNotificationAsReadApi = (notificationId) =>
  requestFirstExistingRoute([
    () => api.patch(`/notifications/${notificationId}/read`, {}),
    () => api.patch("/notifications/read", { notificationId }),
  ]);

export const markAllNotificationsAsReadApi = () =>
  requestFirstExistingRoute([
    () => api.patch("/notifications/read-all", {}),
    () => api.put("/notifications/read-all", {}),
  ]);

/** Returns the unread count, or null if it couldn't be fetched */
export async function fetchUnreadNotificationsCountApi() {
  try {
    const { data } = await api.get("/notifications/unread-count");
    const candidates = [data, data?.unreadCount, data?.count, data?.data?.unreadCount, data?.data];
    const count = candidates.find((value) => typeof value === "number");
    return count ?? null;
  } catch (err) {
    console.warn("fetchUnreadNotificationsCountApi error:", err);
    return null;
  }
}
