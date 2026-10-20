import axios from "axios";
import { getToken } from "../utils/session";

export const API_BASE_URL = "https://route-posts.routemisr.com";

const api = axios.create({ baseURL: API_BASE_URL, timeout: 15000 });

// Attach the auth token to every request
api.interceptors.request.use((config) => {
  const token = getToken();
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
  return err?.response?.status === 401;
}

const isRouteNotFound = (result) => result.status === 404 && /route not found/i.test(result.message || "");

/**
 * Send a request and always resolve to one predictable shape:
 *   success → { success: true, message, ...pick(body) }
 *   failure → { success: false, status, message }
 * `pick` turns the raw body into the fields the app uses (see normalize.js),
 * so components never have to guess where the data is.
 */
export async function request(send, pick) {
  try {
    const { data: body } = await send();
    if (body?.success === false) return { ...body, success: false };
    return { success: true, message: body?.message, ...(pick ? pick(body ?? {}) : {}) };
  } catch (err) {
    return toErrorResult(err);
  }
}

/**
 * Try alternative endpoints in order, moving on ONLY when the server says the
 * route doesn't exist. Any other failure is returned immediately, so a
 * non-idempotent call (like/toggle) is never sent twice.
 */
export async function requestFirstExistingRoute(sends, pick) {
  let result;
  for (const send of sends) {
    result = await request(send, pick);
    if (!isRouteNotFound(result)) break;
  }
  return result;
}

export default api;
