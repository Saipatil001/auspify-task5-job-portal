// app.js — builds the Express app (no database connection here)
const express = require("express");
const cors = require("cors");
const authRoutes = require("./routes/authRoutes");
const jobRoutes = require("./routes/jobRoutes");
const applicationRoutes = require("./routes/applicationRoutes");
const adminRoutes = require("./routes/adminRoutes");

const app = express();
app.use(cors());
app.use(express.json());

app.get("/", (req, res) => res.json({ message: "CareerBridge API is running" }));

app.use("/api/auth", authRoutes);                 // register, login, profile
app.use("/api/jobs", jobRoutes);                  // browse (public), post/manage (employer)
app.use("/api/applications", applicationRoutes);  // apply, track, review
app.use("/api/admin", adminRoutes);               // admin only

module.exports = app;
