import axios from "axios";
import api, { API_BASE_URL, request } from "./client";
import { dataEntity, itemFrom, listFrom, valueFrom } from "./normalize";

/** The token may come at the top level, inside data, or as data itself */
const pickToken = (body) => ({
  token: valueFrom(body, "string", "token") ?? body?.user?.token ?? (typeof body?.data === "string" ? body.data : undefined),
});

const pickUser = (body) => ({ user: itemFrom(body, "user") ?? dataEntity(body) });

// ── Auth (sent without the token) ──
export const signIn = (values) => request(() => axios.post(`${API_BASE_URL}/users/signin`, values), pickToken);

export const signUp = (values) => request(() => axios.post(`${API_BASE_URL}/users/signup`, values));

export const changePassword = ({ password, newPassword }) =>
  request(() => api.patch("/users/change-password", { password, newPassword }), pickToken);

/**
 * The logged-in user. Unlike the rest of this file it throws on failure,
 * so AuthContext can tell an invalid token (401) from a network error.
 */
export async function fetchCurrentUser() {
  const { data } = await api.get("/users/profile-data", { timeout: 10000 });
  return pickUser(data).user;
}

export const getMyProfile = () => request(() => api.get("/users/profile-data"), pickUser);

export const getUserProfile = (userId) =>
  request(
    () => api.get(`/users/${userId}/profile`),
    (body) => ({ ...pickUser(body), isFollowing: valueFrom(body, "boolean", "isFollowing") ?? false })
  );

export const getUserPosts = (userId, limit = 10, page = 1) =>
  request(() => api.get(`/users/${userId}/posts`, { params: { limit, page } }), (body) => ({ posts: listFrom(body, "posts") }));

/** Follow / unfollow */
export const toggleFollow = (userId) =>
  request(
    () => api.put(`/users/${userId}/follow`, {}),
    (body) => ({ following: valueFrom(body, "boolean", "following"), followersCount: valueFrom(body, "number", "followersCount") })
  );

export const getSuggestedUsers = (limit = 3) =>
  request(() => api.get("/users/suggestions", { params: { limit } }), (body) => ({ users: listFrom(body, "suggestions", "users") }));

export function uploadProfilePhoto(file) {
  const formData = new FormData();
  formData.append("photo", file);
  return request(
    () => api.put("/users/upload-photo", formData),
    (body) => ({ photo: itemFrom(body, "user")?.photo ?? valueFrom(body, "string", "photo") })
  );
}
