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

/** @param {Record<string, string>} [params] query filters matching backend */
export function getBooks(params) {
  const q = new URLSearchParams();
  if (params) {
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && String(v).trim() !== "") q.set(k, String(v).trim());
    });
  }
  const qs = q.toString();
  return fetch(`${API_BASE}/api/books${qs ? `?${qs}` : ""}`).then(handleResponse);
}

export function getFeaturedBooks() {
  return fetch(`${API_BASE}/api/books/featured`).then(handleResponse);
}

export function getBookById(id) {
  return fetch(`${API_BASE}/api/books/${id}`).then(handleResponse);
}

export function getRelatedBooks(id) {
  return fetch(`${API_BASE}/api/books/related/${id}`).then(handleResponse);
}

/** multipart/form-data; do not set Content-Type (browser sets boundary) */
export function createBook(formData, token) {
  return fetch(`${API_BASE}/api/books`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  }).then(handleResponse);
}

export function getMyBooks(token) {
  return fetch(`${API_BASE}/api/books/my/books`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  }).then(handleResponse);
}

export function updateBookStatus(id, status, token) {
  return fetch(`${API_BASE}/api/books/${id}/status`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ status }),
  }).then(handleResponse);
}

export function deleteBook(id, token) {
  return fetch(`${API_BASE}/api/books/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  }).then(handleResponse);
}
