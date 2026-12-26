import { useState } from "react";
import { CATEGORIES, EXPERIENCE, JOB_TYPES } from "../utils.js";

export default function JobForm({ initial, defaultCompany, onSubmit, submitLabel }) {
  const isEdit = Boolean(initial);
  const [form, setForm] = useState({
    title: initial?.title || "",
    company: initial?.company || defaultCompany || "",
    location: initial?.location || "",
    type: initial?.type || "Full-time",
    category: initial?.category || CATEGORIES[0],
    experience: initial?.experience || "Fresher",
    salaryMin: initial?.salaryMin ?? "",
    salaryMax: initial?.salaryMax ?? "",
    openings: initial?.openings ?? 1,
    deadline: initial?.deadline ? initial.deadline.slice(0, 10) : "",
    skills: initial?.skills?.join(", ") || "",
    description: initial?.description || "",
    requirements: initial?.requirements || "",
    status: initial?.status || "open",
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await onSubmit({
        ...form,
        salaryMin: Number(form.salaryMin) || 0,
        salaryMax: Number(form.salaryMax) || 0,
        openings: Number(form.openings) || 1,
      });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <form className="panel job-form" onSubmit={handleSubmit}>
      <div className="form-grid">
        <label>Job title
          <input name="title" value={form.title} onChange={handleChange} required maxLength={100} placeholder="e.g. Junior Java Developer" />
        </label>
        <label>Company
          <input name="company" value={form.company} onChange={handleChange} required maxLength={80} />
        </label>
        <label>Location
          <input name="location" value={form.location} onChange={handleChange} required maxLength={60} placeholder="City or Remote" />
        </label>
        <label>Job type
          <select name="type" value={form.type} onChange={handleChange}>
            {JOB_TYPES.map((t) => <option key={t}>{t}</option>)}
          </select>
        </label>
        <label>Category
          <select name="category" value={form.category} onChange={handleChange}>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>
        <label>Experience level
          <select name="experience" value={form.experience} onChange={handleChange}>
            {EXPERIENCE.map((x) => <option key={x}>{x}</option>)}
          </select>
        </label>
        <label>Minimum salary (₹ per month)
          <input type="number" name="salaryMin" value={form.salaryMin} onChange={handleChange} min="0" step="500" />
        </label>
        <label>Maximum salary (₹ per month)
          <input type="number" name="salaryMax" value={form.salaryMax} onChange={handleChange} min="0" step="500" />
        </label>
        <label>Openings
          <input type="number" name="openings" value={form.openings} onChange={handleChange} min="1" />
        </label>
        <label>Application deadline (optional)
          <input type="date" name="deadline" value={form.deadline} onChange={handleChange} />
        </label>
      </div>

      <label>Skills (separate with commas)
        <input name="skills" value={form.skills} onChange={handleChange} placeholder="Java, Spring Boot, MySQL" />
      </label>
      <label>Description
        <textarea name="description" value={form.description} onChange={handleChange} required rows={6} maxLength={4000} />
      </label>
      <label>Requirements (one per line)
        <textarea name="requirements" value={form.requirements} onChange={handleChange} rows={4} maxLength={2000} />
      </label>

      {isEdit && (
        <label>Status
          <select name="status" value={form.status} onChange={handleChange}>
            <option value="open">Open (accepting applications)</option>
            <option value="closed">Closed</option>
          </select>
        </label>
      )}

      {error && <p className="error" role="alert">{error}</p>}
      <button className="btn primary" disabled={busy}>{busy ? "Saving…" : submitLabel}</button>
    </form>
  );
}
