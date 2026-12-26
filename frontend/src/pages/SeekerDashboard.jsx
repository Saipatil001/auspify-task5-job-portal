import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import StatusBadge from "../components/StatusBadge.jsx";
import { getMyApplications, updateProfile, withdrawApplication } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { formatDate } from "../utils.js";

export default function SeekerDashboard() {
  const { user, updateUser } = useAuth();
  const toast = useToast();
  const [tab, setTab] = useState("applications");
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load() {
    try {
      setApplications(await getMyApplications());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => { load(); }, []);

  async function handleWithdraw(a) {
    if (!window.confirm(`Withdraw your application for "${a.job.title}"?`)) return;
    try {
      await withdrawApplication(a._id);
      toast("Application withdrawn");
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  const count = (s) => applications.filter((a) => a.status === s).length;

  return (
    <div className="container">
      <h1 className="page-title">Hello, {user.name.split(" ")[0]}</h1>

      <section className="stats" aria-label="Application summary">
        <div className="stat"><span className="stat-num">{applications.length}</span><span className="stat-label">Applications</span></div>
        <div className="stat"><span className="stat-num">{count("Shortlisted")}</span><span className="stat-label">Shortlisted</span></div>
        <div className="stat"><span className="stat-num">{count("Hired")}</span><span className="stat-label">Hired</span></div>
        <div className="stat"><span className="stat-num">{count("Rejected")}</span><span className="stat-label">Not selected</span></div>
      </section>

      <div className="tabs" role="tablist">
        <button role="tab" aria-selected={tab === "applications"} className={tab === "applications" ? "tab active" : "tab"} onClick={() => setTab("applications")}>My applications</button>
        <button role="tab" aria-selected={tab === "profile"} className={tab === "profile" ? "tab active" : "tab"} onClick={() => setTab("profile")}>My profile</button>
      </div>

      {error && <p className="error">{error}</p>}

      {tab === "applications" ? (
        <div className="panel">
          {loading ? <p className="muted">Loading…</p> : applications.length === 0 ? (
            <div className="empty">
              <p className="empty-title">No applications yet</p>
              <p>Find a job you like and click Apply.</p>
              <Link to="/" className="btn primary">Browse jobs</Link>
            </div>
          ) : (
            <ul className="app-list">
              {applications.map((a) => (
                <li key={a._id} className="app-row">
                  <div>
                    <Link to={`/jobs/${a.job._id}`} className="jc-title">{a.job.title}</Link>
                    <p className="muted small">{a.job.company} · {a.job.location} · Applied {formatDate(a.createdAt)}</p>
                  </div>
                  <div className="app-actions">
                    <StatusBadge status={a.status} />
                    {a.status === "Applied" && <button className="link danger" onClick={() => handleWithdraw(a)}>Withdraw</button>}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : (
        <ProfileForm user={user} onSaved={(u) => { updateUser(u); toast("Profile saved"); }} />
      )}
    </div>
  );
}

function ProfileForm({ user, onSaved }) {
  const p = user.profile || {};
  const [form, setForm] = useState({
    name: user.name, headline: p.headline || "", location: p.location || "",
    phone: p.phone || "", skills: (p.skills || []).join(", "), resumeUrl: p.resumeUrl || "",
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      onSaved(await updateProfile(form));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="panel profile-form" onSubmit={handleSubmit}>
      <p className="muted">Employers see this information when you apply, so keep it up to date.</p>
      <div className="form-grid">
        <label>Full name<input name="name" value={form.name} onChange={handleChange} required /></label>
        <label>Headline<input name="headline" value={form.headline} onChange={handleChange} maxLength={100} placeholder="e.g. Final-year CSE student" /></label>
        <label>Location<input name="location" value={form.location} onChange={handleChange} maxLength={60} /></label>
        <label>Phone<input name="phone" value={form.phone} onChange={handleChange} inputMode="numeric" pattern="[0-9]{10}" title="10-digit phone number" /></label>
      </div>
      <label>Skills (separate with commas)
        <input name="skills" value={form.skills} onChange={handleChange} placeholder="Java, React, SQL" />
      </label>
      <label>Resume link (Google Drive, LinkedIn, GitHub…)
        <input type="url" name="resumeUrl" value={form.resumeUrl} onChange={handleChange} placeholder="https://…" />
      </label>
      {error && <p className="error" role="alert">{error}</p>}
      <button className="btn primary" disabled={busy}>{busy ? "Saving…" : "Save profile"}</button>
    </form>
  );
}
