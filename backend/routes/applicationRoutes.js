// routes/applicationRoutes.js — the application workflow:
// seeker applies -> employer reviews (Shortlisted / Rejected / Hired) -> seeker tracks status
const express = require("express");
const Application = require("../models/Application");
const Job = require("../models/Job");
const auth = require("../middleware/auth");
const requireRole = require("../middleware/requireRole");
const { startOfToday, errorMessage } = require("../utils/helpers");

const router = express.Router();
const { STATUSES } = Application;

router.use(auth);

// APPLY: POST /api/applications   body: { jobId, coverNote }
router.post("/", requireRole("jobseeker"), async (req, res) => {
  try {
    const { jobId, coverNote } = req.body;
    const job = await Job.findById(jobId);
    if (!job || job.status !== "open") {
      return res.status(400).json({ message: "This job is no longer accepting applications" });
    }
    if (job.deadline && job.deadline < startOfToday()) {
      return res.status(400).json({ message: "The application deadline for this job has passed" });
    }
    const application = await Application.create({ job: job._id, applicant: req.user.id, coverNote });
    res.status(201).json(application);
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ message: "You have already applied to this job" });
    res.status(err.name === "ValidationError" || err.name === "CastError" ? 400 : 500).json({ message: errorMessage(err) });
  }
});

// MY APPLICATIONS: GET /api/applications/mine
router.get("/mine", requireRole("jobseeker"), async (req, res) => {
  try {
    const list = await Application.find({ applicant: req.user.id })
      .sort({ createdAt: -1 })
      .populate("job", "title company location type status");
    res.json(list);
  } catch (err) {
    res.status(500).json({ message: errorMessage(err) });
  }
});

// WITHDRAW: DELETE /api/applications/:id  (only while still "Applied")
router.delete("/:id", requireRole("jobseeker"), async (req, res) => {
  try {
    const removed = await Application.findOneAndDelete({ _id: req.params.id, applicant: req.user.id, status: "Applied" });
    if (!removed) {
      return res.status(400).json({ message: "This application can't be withdrawn any more" });
    }
    res.json({ message: "Application withdrawn" });
  } catch (err) {
    res.status(400).json({ message: errorMessage(err) });
  }
});

// APPLICANTS FOR A JOB (job owner or admin): GET /api/applications/job/:jobId
router.get("/job/:jobId", requireRole("employer", "admin"), async (req, res) => {
  try {
    const job = await Job.findById(req.params.jobId);
    if (!job) return res.status(404).json({ message: "Job not found" });
    if (String(job.employer) !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({ message: "You can only view applicants for your own jobs" });
    }
    const applications = await Application.find({ job: job._id })
      .sort({ createdAt: -1 })
      .populate("applicant", "name email profile");
    res.json({ job: { _id: job._id, title: job.title, company: job.company }, applications });
  } catch (err) {
    res.status(400).json({ message: errorMessage(err) });
  }
});

// REVIEW (job owner): PATCH /api/applications/:id/status   body: { status }
router.patch("/:id/status", requireRole("employer", "admin"), async (req, res) => {
  try {
    const { status } = req.body;
    if (!STATUSES.includes(status)) return res.status(400).json({ message: "Invalid status" });

    const application = await Application.findById(req.params.id).populate("job", "employer");
    if (!application) return res.status(404).json({ message: "Application not found" });
    if (String(application.job.employer) !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({ message: "You can only review applicants for your own jobs" });
    }
    application.status = status;
    await application.save();
    res.json({ _id: application._id, status: application.status });
  } catch (err) {
    res.status(400).json({ message: errorMessage(err) });
  }
});

module.exports = router;
