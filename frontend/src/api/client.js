// Thin fetch wrapper. In dev, "/api" is proxied to the backend (see vite.config.js).
// Set VITE_API_URL (e.g. https://host/api) to point somewhere else.
const BASE = import.meta.env.VITE_API_URL || "/api";

async function request(path, options = {}) {
  const res = await fetch(BASE + path, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(data?.error || `Request failed (${res.status})`);
  return data;
}

export const getConfig = () => request("/config");
export const getSiteDevices = (siteId) =>
  request(`/sites/${encodeURIComponent(siteId)}/devices`);
export const submitRequest = (body) =>
  request("/requests", { method: "POST", body: JSON.stringify(body) });
export const applyAdminChanges = (changes) =>
  request("/admin/changes", { method: "POST", body: JSON.stringify({ changes }) });
