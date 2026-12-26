// routes/jobRoutes.js — anyone can browse jobs; employers post and manage their own
const express = require("express");
const Job = require("../models/Job");
const Application = require("../models/Application");
const User = require("../models/User");
const auth = require("../middleware/auth");
const requireRole = require("../middleware/requireRole");
const { escapeRegex, parseList, startOfToday, errorMessage } = require("../utils/helpers");

const router = express.Router();

const SORTS = { newest: { createdAt: -1 }, salary: { salaryMax: -1, createdAt: -1 } };

// Only copy the fields the browser actually sent, so a small update (like closing a job) is safe
function pickJobFields(body) {
  const keys = ["title", "company", "location", "type", "category", "experience",
    "salaryMin", "salaryMax", "description", "requirements", "openings", "deadline", "status"];
  const data = {};
  keys.forEach((k) => { if (body[k] !== undefined) data[k] = body[k]; });
  if (body.skills !== undefined) data.skills = parseList(body.skills);
  if (data.deadline === "") data.deadline = null;
  ["salaryMin", "salaryMax", "openings"].forEach((k) => {
    if (data[k] === "") data[k] = k === "openings" ? 1 : 0;
  });
  return data;
}

// BROWSE: GET /api/jobs?search=&location=&type=&category=&experience=&minSalary=&sort=&page=&limit=
router.get("/", async (req, res) => {
  try {
    const { search, location, type, category, experience, minSalary, sort } = req.query;
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(30, Math.max(1, parseInt(req.query.limit) || 9));

    // Only open jobs whose deadline hasn't passed
    const and = [
      { status: "open" },
      { $or: [{ deadline: null }, { deadline: { $gte: startOfToday() } }] },
    ];
    if (search) {
      const rx = { $regex: escapeRegex(search), $options: "i" };
      and.push({ $or: [{ title: rx }, { company: rx }, { skills: rx }] });
    }
    if (location) and.push({ location: { $regex: escapeRegex(location), $options: "i" } });
    if (type) and.push({ type });
    if (category) and.push({ category });
    if (experience) and.push({ experience });
    if (Number(minSalary) > 0) and.push({ salaryMax: { $gte: Number(minSalary) } });

    const filter = { $and: and };
    const [jobs, total] = await Promise.all([
      Job.find(filter).sort(SORTS[sort] || SORTS.newest).skip((page - 1) * limit).limit(limit),
      Job.countDocuments(filter),
    ]);
    res.json({ jobs, total, page, pages: Math.max(1, Math.ceil(total / limit)) });
  } catch (err) {
    res.status(400).json({ message: errorMessage(err) });
  }
});

// MY JOBS (employer): GET /api/jobs/mine   (above "/:id" on purpose)
router.get("/mine", auth, requireRole("employer"), async (req, res) => {
  try {
    const jobs = await Job.find({ employer: req.user.id }).sort({ createdAt: -1 }).lean();
    const counts = await Application.aggregate([
      { $match: { job: { $in: jobs.map((j) => j._id) } } },
      {
        $group: {
          _id: "$job",
          total: { $sum: 1 },
          shortlisted: { $sum: { $cond: [{ $eq: ["$status", "Shortlisted"] }, 1, 0] } },
        },
      },
    ]);
    const byJob = new Map(counts.map((c) => [String(c._id), c]));
    res.json(
      jobs.map((j) => ({
        ...j,
        applicantCount: byJob.get(String(j._id))?.total || 0,
        shortlistedCount: byJob.get(String(j._id))?.shortlisted || 0,
      }))
    );
  } catch (err) {
    res.status(500).json({ message: errorMessage(err) });
  }
});

// ONE JOB: GET /api/jobs/:id
router.get("/:id", async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: "Job not found" });
    res.json(job);
  } catch (err) {
    res.status(400).json({ message: errorMessage(err) });
  }
});

// POST A JOB (employer): POST /api/jobs
router.post("/", auth, requireRole("employer"), async (req, res) => {
  try {
    const data = pickJobFields(req.body);
    if (!data.company) {
      const me = await User.findById(req.user.id);
      data.company = me.company;
    }
    const job = await Job.create({ ...data, employer: req.user.id });
    res.status(201).json(job);
  } catch (err) {
    res.status(400).json({ message: errorMessage(err) });
  }
});

// Loads a job and checks that the logged-in user owns it (or is the admin)
async function loadOwnedJob(req, res) {
  const job = await Job.findById(req.params.id);
  if (!job) {
    res.status(404).json({ message: "Job not found" });
    return null;
  }
  if (String(job.employer) !== req.user.id && req.user.role !== "admin") {
    res.status(403).json({ message: "You can only manage your own jobs" });
    return null;
  }
  return job;
}

// EDIT / CLOSE (owner or admin): PUT /api/jobs/:id
router.put("/:id", auth, requireRole("employer", "admin"), async (req, res) => {
  try {
    const job = await loadOwnedJob(req, res);
    if (!job) return;
    job.set(pickJobFields(req.body));
    await job.save();
    res.json(job);
  } catch (err) {
    res.status(400).json({ message: errorMessage(err) });
  }
});

// DELETE (owner or admin): DELETE /api/jobs/:id  — also removes its applications
router.delete("/:id", auth, requireRole("employer", "admin"), async (req, res) => {
  try {
    const job = await loadOwnedJob(req, res);
    if (!job) return;
    await Application.deleteMany({ job: job._id });
    await job.deleteOne();
    res.json({ message: "Job deleted" });
  } catch (err) {
    res.status(400).json({ message: errorMessage(err) });
  }
});

module.exports = router;
