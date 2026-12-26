// api.js — every call to the backend lives here
const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

let onUnauthorized = () => {};
export const setUnauthorizedHandler = (fn) => { onUnauthorized = fn; };

async function request(path, options = {}) {
  const token = localStorage.getItem("token");
  const res = await fetch(`${API}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  // Expired token or blocked account while logged in -> back to login
  if ((res.status === 401 || res.status === 403) && token && /session|blocked|account/i.test(data.message || "")) {
    onUnauthorized();
  }
  if (!res.ok) throw new Error(data.message || "Request failed");
  return data;
}

const body = (b) => JSON.stringify(b);
function query(params = {}) {
  const q = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => v !== "" && v != null && q.set(k, v));
  const s = q.toString();
  return s ? `?${s}` : "";
}

// auth + profile
export const login = (b) => request("/auth/login", { method: "POST", body: body(b) });
export const register = (b) => request("/auth/register", { method: "POST", body: body(b) });
export const updateProfile = (b) => request("/auth/me", { method: "PUT", body: body(b) });

// jobs
export const getJobs = (params) => request(`/jobs${query(params)}`);
export const getJob = (id) => request(`/jobs/${id}`);
export const getMyJobs = () => request("/jobs/mine");
export const createJob = (j) => request("/jobs", { method: "POST", body: body(j) });
export const updateJob = (id, j) => request(`/jobs/${id}`, { method: "PUT", body: body(j) });
export const deleteJob = (id) => request(`/jobs/${id}`, { method: "DELETE" });

// applications
export const applyToJob = (b) => request("/applications", { method: "POST", body: body(b) });
export const getMyApplications = () => request("/applications/mine");
export const withdrawApplication = (id) => request(`/applications/${id}`, { method: "DELETE" });
export const getJobApplications = (jobId) => request(`/applications/job/${jobId}`);
export const setApplicationStatus = (id, status) =>
  request(`/applications/${id}/status`, { method: "PATCH", body: body({ status }) });

// admin
export const getAdminStats = () => request("/admin/stats");
export const getAdminUsers = () => request("/admin/users");
export const getAdminJobs = () => request("/admin/jobs");
export const setUserBlocked = (id, blocked) =>
  request(`/admin/users/${id}/block`, { method: "PATCH", body: body({ blocked }) });
