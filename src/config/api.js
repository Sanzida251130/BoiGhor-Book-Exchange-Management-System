/** Backend origin — override with VITE_API_URL in `.env` (Vite exposes only VITE_* vars). */
export const API_BASE = (import.meta.env.VITE_API_URL || "http://localhost:5000").replace(
  /\/$/,
  ""
);
