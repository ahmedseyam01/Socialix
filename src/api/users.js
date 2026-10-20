import axios from "axios";
import api, { API_BASE_URL, toErrorResult } from "./client";

async function call(request) {
  try {
    const { data } = await request();
    return data;
  } catch (err) {
    return toErrorResult(err);
  }
}

// ── Auth (no token attached) ──
export const sendLoginData = (values) => call(() => axios.post(`${API_BASE_URL}/users/signin`, values));

export const sendRegisterData = (values) => call(() => axios.post(`${API_BASE_URL}/users/signup`, values));

export const sendChangePasswordData = (values) =>
  call(() =>
    api.patch("/users/change-password", { password: values.password, newPassword: values.newPassword })
  );

// Throws on failure so callers can tell an invalid token (401) from a network error
export async function fetchUserProfileAPI() {
  const { data } = await api.get("/users/profile-data", { timeout: 10000 });
  return data?.data?.user || data?.user || null;
}

export const getMyProfileApi = () => call(() => api.get("/users/profile-data"));

export const getUserProfileApi = (userId) => call(() => api.get(`/users/${userId}/profile`));

export const getUserPostsApi = (userId, limit = 10, page = 1) =>
  call(() => api.get(`/users/${userId}/posts`, { params: { limit, page } }));

// Toggle follow/unfollow
export const followUserApi = (userId) => call(() => api.put(`/users/${userId}/follow`, {}));

export const fetchSuggestedUsersApi = (limit = 3) => call(() => api.get("/users/suggestions", { params: { limit } }));

export function uploadProfilePhotoApi(file) {
  const formData = new FormData();
  formData.append("photo", file);
  return call(() => api.put("/users/upload-photo", formData));
}
