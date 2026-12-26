// utils/helpers.js — small shared helpers
exports.escapeRegex = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Accepts "react, node, sql" or ["react","node"] and returns a clean array
exports.parseList = (value, max = 15) => {
  const list = Array.isArray(value) ? value : String(value ?? "").split(",");
  return list.map((s) => String(s).trim()).filter(Boolean).slice(0, max);
};

exports.startOfToday = () => {
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  return d;
};

exports.errorMessage = (err) => {
  if (err.name === "ValidationError") return Object.values(err.errors).map((e) => e.message).join(", ");
  if (err.name === "CastError") return "Invalid value or ID";
  return "Something went wrong on the server";
};
