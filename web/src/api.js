const configuredApiUrl = import.meta.env.VITE_API_URL || "/api";

export const API_BASE = configuredApiUrl.replace(/\/$/, "");

export function apiUrl(path = "") {
  return `${API_BASE}/${path.replace(/^\//, "")}`;
}

export function apiFetch(input, options = {}) {
  const token = localStorage.getItem("psaInventoryToken");
  const headers = new Headers(options.headers || {});
  if (token) headers.set("Authorization", `Bearer ${token}`);
  return fetch(input, { ...options, headers });
}
