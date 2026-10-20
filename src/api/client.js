import axios from "axios";

export const API_BASE_URL = "https://route-posts.routemisr.com";

const api = axios.create({ baseURL: API_BASE_URL, timeout: 15000 });

// Attach the auth token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.token = token;
  return config;
});

// Normalize a failed request into the same shape the API returns on errors.
// Always carries `success: false`, so callers can check one flag.
export function toErrorResult(err) {
  const status = err?.response?.status; // undefined = the request never reached the server
  const body = err?.response?.data;
  if (body && typeof body === "object") return { ...body, success: false, status };
  return { success: false, status, message: err?.message || "Network Error" };
}

export function isUnauthorized(err) {
  return err.response?.status === 401;
}

function isRouteNotFound(err) {
  return err.response?.status === 404 && /route not found/i.test(err.response?.data?.message || "");
}

/**
 * Try alternative endpoints in order, moving on ONLY when the server says the
 * route doesn't exist. Any other failure is returned immediately, so a
 * non-idempotent call (like/toggle) is never sent twice.
 */
export async function requestFirstExistingRoute(requests) {
  let lastErr;
  for (const send of requests) {
    try {
      const { data } = await send();
      return data;
    } catch (err) {
      lastErr = err;
      if (!isRouteNotFound(err)) break;
    }
  }
  return toErrorResult(lastErr);
}

export default api;
