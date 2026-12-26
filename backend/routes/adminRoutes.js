// routes/adminRoutes.js — admin only: platform stats, users, all jobs
const express = require("express");
const User = require("../models/User");
const Job = require("../models/Job");
const Application = require("../models/Application");
const auth = require("../middleware/auth");
const requireRole = require("../middleware/requireRole");
const { errorMessage } = require("../utils/helpers");

const router = express.Router();
router.use(auth, requireRole("admin"));

// STATS: GET /api/admin/stats
router.get("/stats", async (req, res) => {
  try {
    const [seekers, employers, openJobs, closedJobs, applications, hired] = await Promise.all([
      User.countDocuments({ role: "jobseeker" }),
      User.countDocuments({ role: "employer" }),
      Job.countDocuments({ status: "open" }),
      Job.countDocuments({ status: "closed" }),
      Application.countDocuments(),
      Application.countDocuments({ status: "Hired" }),
    ]);
    res.json({ seekers, employers, openJobs, closedJobs, applications, hired });
  } catch (err) {
    res.status(500).json({ message: errorMessage(err) });
  }
});

// USERS: GET /api/admin/users
router.get("/users", async (req, res) => {
  try {
    res.json(await User.find().select("-password").sort({ createdAt: -1 }).limit(500));
  } catch (err) {
    res.status(500).json({ message: errorMessage(err) });
  }
});

// BLOCK / UNBLOCK: PATCH /api/admin/users/:id/block   body: { blocked: true|false }
router.patch("/users/:id/block", async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    if (user.role === "admin") return res.status(400).json({ message: "Admin accounts can't be blocked" });
    user.isBlocked = Boolean(req.body.blocked);
    await user.save();
    res.json({ _id: user._id, isBlocked: user.isBlocked });
  } catch (err) {
    res.status(400).json({ message: errorMessage(err) });
  }
});

// ALL JOBS: GET /api/admin/jobs   (delete one with DELETE /api/jobs/:id)
router.get("/jobs", async (req, res) => {
  try {
    const jobs = await Job.find().sort({ createdAt: -1 }).limit(500).populate("employer", "name email");
    res.json(jobs);
  } catch (err) {
    res.status(500).json({ message: errorMessage(err) });
  }
});

module.exports = router;
