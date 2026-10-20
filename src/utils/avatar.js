import { DEFAULT_API_AVATAR } from "../Context/contexts";

// The photo always comes from the server; this only decides whether "Remove Photo" makes sense
export function hasCustomPhoto(photo) {
  return Boolean(photo) && photo !== DEFAULT_API_AVATAR;
}

// The API has no "delete photo" endpoint, so removing = uploading the default avatar.
// A same-origin copy lives in /public because the API's image host doesn't allow CORS.
export async function getDefaultAvatarFile() {
  const response = await fetch("/default-avatar.png");
  if (!response.ok) throw new Error("Default avatar not found");
  const blob = await response.blob();
  return new File([blob], "default-avatar.png", { type: "image/png" });
}
