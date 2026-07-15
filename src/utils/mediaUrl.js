import { API_BASE } from "../config/api.js";

/** Turn `/uploads/x.webp` or full URLs into a browser-ready image src */
export function resolveMediaUrl(path) {
  if (!path) return "";
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  const p = path.startsWith("/") ? path : `/${path}`;
  return `${API_BASE}${p}`;
}
