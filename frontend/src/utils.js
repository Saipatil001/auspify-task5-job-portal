// utils.js — shared constants and helpers
export const JOB_TYPES = ["Full-time", "Part-time", "Internship", "Contract"];
export const CATEGORIES = ["Software Development", "Data & AI", "Design", "Marketing", "Sales", "Customer Support", "Operations"];
export const EXPERIENCE = ["Fresher", "1-3 years", "3+ years"];
export const APP_STATUSES = ["Applied", "Shortlisted", "Rejected", "Hired"];

const num = new Intl.NumberFormat("en-IN");
export function formatSalary(min, max) {
  if (!min && !max) return "Salary not disclosed";
  if (min === max) return `₹${num.format(max)} / month`;
  return `₹${num.format(min)} – ₹${num.format(max)} / month`;
}

export function timeAgo(iso) {
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
  if (days < 1) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 30) return `${days} days ago`;
  const months = Math.floor(days / 30);
  return `${months} ${months === 1 ? "month" : "months"} ago`;
}

export const formatDate = (iso) =>
  new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

export const initials = (name = "") =>
  name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join("") || "?";

const COLORS = ["#2547d0", "#0e8a6b", "#c2410c", "#7c3aed", "#be185d", "#0f766e", "#b45309"];
export function colorFor(text = "") {
  let sum = 0;
  for (const ch of text) sum += ch.charCodeAt(0);
  return COLORS[sum % COLORS.length];
}

export const isExpired = (job) => job.deadline && new Date(job.deadline) < new Date(new Date().setHours(0, 0, 0, 0));
