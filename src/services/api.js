/**
 * Thin compatibility layer — prefer `bookService.js` and `authService.js` in new code.
 */
import { API_BASE } from "../config/api.js";
import * as bookService from "./bookService.js";
import * as exchangeService from "./exchangeService.js";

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

/** @deprecated use bookService.getBooks */
export const booksApi = {
  list: (params = {}) => bookService.getBooks(params),
  get: (id) => bookService.getBookById(id),
  create: (formData, token) => bookService.createBook(formData, token),
};

export const authApi = {
  login: (credentials) =>
    fetch(`${API_BASE}/api/users/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(credentials),
    }).then(handleResponse),
  register: (payload) =>
    fetch(`${API_BASE}/api/users/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }).then(handleResponse),
};

export const exchangesApi = {
  request: (bookId, token, body) => exchangeService.requestBookExchange(token, bookId, body),
};
