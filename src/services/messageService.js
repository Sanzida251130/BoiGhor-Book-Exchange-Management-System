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

function jsonAuthHeaders(token) {
  return {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };
}

/** @param {{ receiverId: string, bookId?: string }} body */
export function createOrGetConversation(token, { receiverId, bookId }) {
  const body = { receiverId };
  if (bookId) body.bookId = bookId;
  return fetch(`${API_BASE}/api/messages/conversation`, {
    method: "POST",
    headers: jsonAuthHeaders(token),
    body: JSON.stringify(body),
  }).then(handleResponse);
}

/** @param {{ conversationId: string, receiverId: string, text: string }} body */
export function sendMessage(token, { conversationId, receiverId, text }) {
  return fetch(`${API_BASE}/api/messages/send`, {
    method: "POST",
    headers: jsonAuthHeaders(token),
    body: JSON.stringify({ conversationId, receiverId, text }),
  }).then(handleResponse);
}

export function getConversations(token) {
  return fetch(`${API_BASE}/api/messages/conversations`, {
    headers: { Authorization: `Bearer ${token}` },
  }).then(handleResponse);
}

/** @param {{ limit?: number, skip?: number, order?: 'asc'|'desc' }} [opts] */
export function getConversationMessages(token, conversationId, opts = {}) {
  const q = new URLSearchParams();
  if (opts.limit != null) q.set("limit", String(opts.limit));
  if (opts.skip != null) q.set("skip", String(opts.skip));
  if (opts.order) q.set("order", opts.order);
  const qs = q.toString();
  return fetch(`${API_BASE}/api/messages/${conversationId}${qs ? `?${qs}` : ""}`, {
    headers: { Authorization: `Bearer ${token}` },
  }).then(handleResponse);
}

export function markConversationRead(token, conversationId) {
  return fetch(`${API_BASE}/api/messages/read/${conversationId}`, {
    method: "PATCH",
    headers: { Authorization: `Bearer ${token}` },
  }).then(handleResponse);
}
