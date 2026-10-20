import { getToken } from "./session";

/** The basic profile inside the JWT, so the UI has a name before /profile-data answers */
export function getDecodedTokenProfile(token = getToken()) {
  if (!token) return null;
  try {
    const base64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(atob(base64));
    return {
      id: payload.id || payload._id || null,
      name: payload.name || payload.username || "User",
      username: payload.username || "user",
      photo: payload.photo || "",
    };
  } catch {
    return null; // malformed token: the profile request decides whether it's still valid
  }
}
