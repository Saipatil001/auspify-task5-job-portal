// models/Job.js — a job posted by an employer
const mongoose = require("mongoose");

const TYPES = ["Full-time", "Part-time", "Internship", "Contract"];
const CATEGORIES = ["Software Development", "Data & AI", "Design", "Marketing", "Sales", "Customer Support", "Operations"];
const EXPERIENCE = ["Fresher", "1-3 years", "3+ years"];

const jobSchema = new mongoose.Schema(
  {
    employer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: [true, "Job title is required"], trim: true, maxlength: [100, "Title is too long"] },
    company: { type: String, required: [true, "Company name is required"], trim: true, maxlength: 80 },
    location: { type: String, required: [true, "Location is required"], trim: true, maxlength: 60 },
    type: { type: String, enum: { values: TYPES, message: "Choose a valid job type" }, required: [true, "Job type is required"] },
    category: { type: String, enum: { values: CATEGORIES, message: "Choose a valid category" }, required: [true, "Category is required"] },
    experience: { type: String, enum: { values: EXPERIENCE, message: "Choose a valid experience level" }, required: [true, "Experience level is required"] },
    salaryMin: { type: Number, min: [0, "Salary can't be negative"], default: 0 }, // ₹ per month
    salaryMax: { type: Number, min: [0, "Salary can't be negative"], default: 0 },
    description: { type: String, required: [true, "Description is required"], trim: true, maxlength: [4000, "Description is too long"] },
    requirements: { type: String, trim: true, maxlength: [2000, "Requirements are too long"], default: "" },
    skills: { type: [String], default: [] },
    openings: { type: Number, min: [1, "At least 1 opening"], default: 1 },
    deadline: { type: Date, default: null },
    status: { type: String, enum: ["open", "closed"], default: "open" },
  },
  { timestamps: true }
);

jobSchema.pre("validate", function (next) {
  if (this.salaryMax < this.salaryMin) this.invalidate("salaryMax", "Maximum salary can't be less than minimum");
  next();
});

module.exports = mongoose.model("Job", jobSchema);
module.exports.TYPES = TYPES;
module.exports.CATEGORIES = CATEGORIES;
module.exports.EXPERIENCE = EXPERIENCE;
