import { local } from "./storage";
import { clearHomeCache } from "./feedCache";

const TOKEN_KEY = "token";

// Everything stored per logged-in user. Cleared on login/logout so the next
// account on the same browser never sees the previous user's data.
const USER_STORAGE_KEYS = [
  TOKEN_KEY,
  "comment_attached_images",
  "problem_reports",
  // Legacy keys from older versions, still cleared so they don't linger
  "user_custom_photo",
  "user_profile_photo_removed",
  "mySharedPosts",
  "bookmarkedPosts",
  "myCreatedPosts",
  "read_notifications_ids",
  "all_notifications_marked_read",
];

export const getToken = () => local.getText(TOKEN_KEY);

export const setToken = (token) => local.setText(TOKEN_KEY, token);

export function clearUserSession() {
  USER_STORAGE_KEYS.forEach(local.remove);
  clearHomeCache();
}
