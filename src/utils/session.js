import { clearHomeCache } from "./feedCache";

// Everything stored per logged-in user. Cleared on login/logout so the next
// account on the same browser never sees the previous user's data.
const USER_STORAGE_KEYS = [
  "token",
  "user_custom_photo",
  "user_profile_photo_removed",
  "mySharedPosts",
  "bookmarkedPosts",
  "myCreatedPosts", // legacy key from older versions
  "comment_attached_images",
  "problem_reports",
  "read_notifications_ids",
  "all_notifications_marked_read",
];

export function clearUserSession() {
  USER_STORAGE_KEYS.forEach((key) => localStorage.removeItem(key));
  clearHomeCache();
}

export function readJSON(key, defaultValue) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : defaultValue;
  } catch {
    return defaultValue;
  }
}
