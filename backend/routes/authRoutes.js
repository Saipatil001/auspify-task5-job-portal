// routes/authRoutes.js — register, login, profile
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const auth = require("../middleware/auth");
const { parseList, errorMessage } = require("../utils/helpers");

const router = express.Router();

const makeToken = (user) => jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "7d" });
const publicUser = (u) => ({
  id: u._id,
  name: u.name,
  email: u.email,
  role: u.role,
  company: u.company || "",
  profile: {
    headline: u.profile?.headline || "",
    skills: u.profile?.skills || [],
    location: u.profile?.location || "",
    phone: u.profile?.phone || "",
    resumeUrl: u.profile?.resumeUrl || "",
  },
});

// REGISTER: POST /api/auth/register  (role can only be "jobseeker" or "employer")
router.post("/register", async (req, res) => {
  try {
    const { name, email, password, role, company } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, email and password are required" });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters" });
    }
    const finalRole = role === "employer" ? "employer" : "jobseeker";
    if (finalRole === "employer" && !(company || "").trim()) {
      return res.status(400).json({ message: "Company name is required for employers" });
    }
    if (await User.findOne({ email: email.trim().toLowerCase() })) {
      return res.status(409).json({ message: "An account with this email already exists" });
    }
    const hash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name, email, password: hash, role: finalRole,
      company: finalRole === "employer" ? company : undefined,
    });
    res.status(201).json({ token: makeToken(user), user: publicUser(user) });
  } catch (err) {
    res.status(err.name === "ValidationError" ? 400 : 500).json({ message: errorMessage(err) });
  }
});

// LOGIN: POST /api/auth/login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: "Email and password are required" });
    const user = await User.findOne({ email: email.trim().toLowerCase() });
    const ok = user && (await bcrypt.compare(password, user.password));
    if (!ok) return res.status(401).json({ message: "Invalid email or password" });
    if (user.isBlocked) return res.status(403).json({ message: "Your account has been blocked. Please contact the admin." });
    res.json({ token: makeToken(user), user: publicUser(user) });
  } catch {
    res.status(500).json({ message: "Something went wrong on the server" });
  }
});

// CURRENT USER: GET /api/auth/me
router.get("/me", auth, async (req, res) => {
  try {
    res.json(publicUser(await User.findById(req.user.id)));
  } catch {
    res.status(500).json({ message: "Something went wrong on the server" });
  }
});

// UPDATE PROFILE: PUT /api/auth/me
router.put("/me", auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    const { name, company, headline, skills, location, phone, resumeUrl } = req.body;

    if (name !== undefined) user.name = name;
    if (company !== undefined && user.role === "employer") user.company = company;
    if (user.role === "jobseeker") {
      if (headline !== undefined) user.set("profile.headline", headline);
      if (skills !== undefined) user.set("profile.skills", parseList(skills));
      if (location !== undefined) user.set("profile.location", location);
      if (phone !== undefined) user.set("profile.phone", phone);
      if (resumeUrl !== undefined) user.set("profile.resumeUrl", resumeUrl);
    }
    await user.save();
    res.json(publicUser(user));
  } catch (err) {
    res.status(err.name === "ValidationError" ? 400 : 500).json({ message: errorMessage(err) });
  }
});

module.exports = router;
