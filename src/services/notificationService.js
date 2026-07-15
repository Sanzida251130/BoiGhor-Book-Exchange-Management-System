import { API_BASE } from "../config/api.js";

async function handleResponse(res) {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message = data.message || `Request failed (${res.status})`;
    const err = new Error(message);
    err.status = res.status;
    throw err;
  }
  return data;
}

/** @param {string} token @param {{ limit?: number, skip?: number }} [opts] */
export function getNotifications(token, opts = {}) {
  const q = new URLSearchParams();
  if (opts.limit != null) q.set("limit", String(opts.limit));
  if (opts.skip != null) q.set("skip", String(opts.skip));
  const qs = q.toString();
  return fetch(`${API_BASE}/api/notifications${qs ? `?${qs}` : ""}`, {
    headers: { Authorization: `Bearer ${token}` },
  }).then(handleResponse);
}

export function markNotificationRead(token, id) {
  return fetch(`${API_BASE}/api/notifications/${id}/read`, {
    method: "PATCH",
    headers: { Authorization: `Bearer ${token}` },
  }).then(handleResponse);
}
