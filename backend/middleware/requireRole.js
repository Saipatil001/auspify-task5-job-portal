// middleware/requireRole.js — use AFTER auth:  requireRole("employer")  or  requireRole("employer", "admin")
module.exports = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({ message: "You don't have access to this action" });
  }
  next();
};
