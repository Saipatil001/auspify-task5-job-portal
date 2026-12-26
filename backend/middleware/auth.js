// middleware/auth.js — checks the login token, then looks the user up so that
// roles and blocked accounts are always judged by the database, not the token.
const jwt = require("jsonwebtoken");
const User = require("../models/User");

module.exports = async function auth(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return res.status(401).json({ message: "Please log in to continue" });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select("role isBlocked");
    if (!user) return res.status(401).json({ message: "Account not found. Please log in again." });
    if (user.isBlocked) return res.status(403).json({ message: "Your account has been blocked. Please contact the admin." });
    req.user = { id: String(user._id), role: user.role };
    next();
  } catch {
    res.status(401).json({ message: "Session expired. Please log in again." });
  }
};
