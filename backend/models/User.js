// models/User.js — job seekers, employers and the admin all live here (role decides which)
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, "Name is required"], trim: true, maxlength: 60 },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, "Enter a valid email"],
    },
    password: { type: String, required: true }, // bcrypt hash
    role: { type: String, enum: ["jobseeker", "employer", "admin"], default: "jobseeker" },
    company: { type: String, trim: true, maxlength: [80, "Company name is too long"] }, // employers
    isBlocked: { type: Boolean, default: false },
    // job seeker profile
    profile: {
      headline: { type: String, trim: true, maxlength: [100, "Headline is too long"] },
      skills: { type: [String], default: [] },
      location: { type: String, trim: true, maxlength: 60 },
      phone: {
        type: String,
        trim: true,
        validate: { validator: (v) => !v || /^[0-9]{10}$/.test(v), message: "Phone must be 10 digits" },
      },
      resumeUrl: { type: String, trim: true, maxlength: 300 },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
