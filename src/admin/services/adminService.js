import { API_BASE } from "../../config/api.js";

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

function authHeaders(token) {
  if (!token || token === "null" || token === "undefined") {
    throw new Error("Not authenticated — please log in again");
  }
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
}

function buildQuery(params = {}) {
  const clean = Object.fromEntries(
    Object.entries(params).filter(
      ([, v]) => v !== "" && v !== undefined && v !== null
    )
  );
  return new URLSearchParams(clean).toString();
}

export function getAdminStats(token) {
  return fetch(`${API_BASE}/api/admin/stats`, {
    headers: authHeaders(token),
  }).then(handleResponse);
}

export function getAdminAnalytics(token) {
  return fetch(`${API_BASE}/api/admin/analytics`, {
    headers: authHeaders(token),
  }).then(handleResponse);
}

export function getAdminUsers(token, params = {}) {
  const q = buildQuery(params);
  const url = q ? `${API_BASE}/api/admin/users?${q}` : `${API_BASE}/api/admin/users`;
  if (import.meta.env.DEV) {
    console.log("[adminService] GET", url);
  }
  return fetch(url, {
    headers: authHeaders(token),
  }).then((res) => {
    if (import.meta.env.DEV) {
      console.log("[adminService] GET /users status:", res.status);
    }
    return handleResponse(res);
  });
}

export function suspendUser(token, id, reason) {
  return fetch(`${API_BASE}/api/admin/users/${id}/suspend`, {
    method: "PATCH",
    headers: authHeaders(token),
    body: JSON.stringify({ reason }),
  }).then(handleResponse);
}

export function activateUser(token, id) {
  return fetch(`${API_BASE}/api/admin/users/${id}/activate`, {
    method: "PATCH",
    headers: authHeaders(token),
  }).then(handleResponse);
}

export function deleteUser(token, id) {
  return fetch(`${API_BASE}/api/admin/users/${id}`, {
    method: "DELETE",
    headers: authHeaders(token),
  }).then(handleResponse);
}

export function getAdminBooks(token, params = {}) {
  const q = new URLSearchParams(params).toString();
  return fetch(`${API_BASE}/api/admin/books?${q}`, {
    headers: authHeaders(token),
  }).then(handleResponse);
}

export function deleteBook(token, id) {
  return fetch(`${API_BASE}/api/admin/books/${id}`, {
    method: "DELETE",
    headers: authHeaders(token),
  }).then(handleResponse);
}

export function getAdminReports(token, params = {}) {
  const q = new URLSearchParams(params).toString();
  return fetch(`${API_BASE}/api/admin/reports?${q}`, {
    headers: authHeaders(token),
  }).then(handleResponse);
}

export function resolveReport(token, id, body) {
  return fetch(`${API_BASE}/api/admin/reports/${id}/resolve`, {
    method: "PATCH",
    headers: authHeaders(token),
    body: JSON.stringify(body),
  }).then(handleResponse);
}

export function dismissReport(token, id, body = {}) {
  return fetch(`${API_BASE}/api/admin/reports/${id}/dismiss`, {
    method: "PATCH",
    headers: authHeaders(token),
    body: JSON.stringify(body),
  }).then(handleResponse);
}

export function getAdminExchanges(token, params = {}) {
  const q = new URLSearchParams(params).toString();
  return fetch(`${API_BASE}/api/admin/exchanges?${q}`, {
    headers: authHeaders(token),
  }).then(handleResponse);
}

export function sendAnnouncement(token, payload) {
  return fetch(`${API_BASE}/api/admin/announcement`, {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  }).then(handleResponse);
}
