// models/Application.js — one job seeker applying to one job
const mongoose = require("mongoose");

const STATUSES = ["Applied", "Shortlisted", "Rejected", "Hired"];

const applicationSchema = new mongoose.Schema(
  {
    job: { type: mongoose.Schema.Types.ObjectId, ref: "Job", required: true, index: true },
    applicant: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    coverNote: { type: String, trim: true, maxlength: [1000, "Cover note is too long"], default: "" },
    status: { type: String, enum: STATUSES, default: "Applied" },
  },
  { timestamps: true }
);

// The database itself refuses a second application to the same job by the same person
applicationSchema.index({ job: 1, applicant: 1 }, { unique: true });

module.exports = mongoose.model("Application", applicationSchema);
module.exports.STATUSES = STATUSES;
