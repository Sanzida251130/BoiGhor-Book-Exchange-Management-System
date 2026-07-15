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

function authHeaders(token) {
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
}

/** @param {string} token @param {string} bookId @param {{ message?: string }} [body] */
export function requestBookExchange(token, bookId, body = {}) {
  return fetch(`${API_BASE}/api/exchanges/request/${bookId}`, {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify(body),
  }).then(handleResponse);
}

export function getIncomingExchangeRequests(token) {
  return fetch(`${API_BASE}/api/exchanges/incoming`, {
    headers: { Authorization: `Bearer ${token}` },
  }).then(handleResponse);
}

export function getSentExchangeRequests(token) {
  return fetch(`${API_BASE}/api/exchanges/sent`, {
    headers: { Authorization: `Bearer ${token}` },
  }).then(handleResponse);
}

export function acceptExchangeRequest(token, id) {
  return fetch(`${API_BASE}/api/exchanges/${id}/accept`, {
    method: "PATCH",
    headers: authHeaders(token),
  }).then(handleResponse);
}

export function rejectExchangeRequest(token, id) {
  return fetch(`${API_BASE}/api/exchanges/${id}/reject`, {
    method: "PATCH",
    headers: authHeaders(token),
  }).then(handleResponse);
}

export function cancelExchangeRequest(token, id) {
  return fetch(`${API_BASE}/api/exchanges/${id}/cancel`, {
    method: "PATCH",
    headers: authHeaders(token),
  }).then(handleResponse);
}
