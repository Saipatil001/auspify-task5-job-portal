import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { deleteJob, getMyJobs, updateJob } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { formatDate } from "../utils.js";

export default function EmployerDashboard() {
  const { user } = useAuth();
  const toast = useToast();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load() {
    try {
      setJobs(await getMyJobs());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => { load(); }, []);

  async function toggleStatus(job) {
    try {
      await updateJob(job._id, { status: job.status === "open" ? "closed" : "open" });
      toast(job.status === "open" ? "Job closed" : "Job reopened");
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(job) {
    if (!window.confirm(`Delete "${job.title}" and all its applications? This can't be undone.`)) return;
    try {
      await deleteJob(job._id);
      toast("Job deleted");
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  const open = jobs.filter((j) => j.status === "open").length;
  const applicants = jobs.reduce((n, j) => n + j.applicantCount, 0);
  const shortlisted = jobs.reduce((n, j) => n + j.shortlistedCount, 0);

  return (
    <div className="container">
      <div className="page-head">
        <div>
          <h1 className="page-title">{user.company || "Employer"} dashboard</h1>
        </div>
        <Link to="/employer/jobs/new" className="btn cta">+ Post a new job</Link>
      </div>

      <section className="stats" aria-label="Hiring summary">
        <div className="stat"><span className="stat-num">{jobs.length}</span><span className="stat-label">Jobs posted</span></div>
        <div className="stat"><span className="stat-num">{open}</span><span className="stat-label">Open now</span></div>
        <div className="stat"><span className="stat-num">{applicants}</span><span className="stat-label">Total applicants</span></div>
        <div className="stat"><span className="stat-num">{shortlisted}</span><span className="stat-label">Shortlisted</span></div>
      </section>

      {error && <p className="error">{error}</p>}

      <div className="panel">
        <h2>Your job listings</h2>
        {loading ? <p className="muted">Loading…</p> : jobs.length === 0 ? (
          <div className="empty">
            <p className="empty-title">You haven't posted any jobs yet</p>
            <Link to="/employer/jobs/new" className="btn primary">Post your first job</Link>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Job</th><th>Status</th><th>Applicants</th><th>Posted</th><th><span className="sr-only">Actions</span></th></tr>
              </thead>
              <tbody>
                {jobs.map((j) => (
                  <tr key={j._id}>
                    <td>
                      <Link to={`/jobs/${j._id}`} className="jc-title small-title">{j.title}</Link>
                      <div className="muted small">{j.location} · {j.type}</div>
                    </td>
                    <td><span className={`badge ${j.status === "open" ? "status-hired" : "status-rejected"}`}>{j.status === "open" ? "Open" : "Closed"}</span></td>
                    <td>
                      <Link to={`/employer/jobs/${j._id}/applicants`}><strong>{j.applicantCount}</strong> {j.applicantCount === 1 ? "applicant" : "applicants"}</Link>
                      {j.shortlistedCount > 0 && <div className="muted small">{j.shortlistedCount} shortlisted</div>}
                    </td>
                    <td className="small">{formatDate(j.createdAt)}</td>
                    <td className="row-actions">
                      <Link className="link" to={`/employer/jobs/${j._id}/edit`}>Edit</Link>
                      <button className="link" onClick={() => toggleStatus(j)}>{j.status === "open" ? "Close" : "Reopen"}</button>
                      <button className="link danger" onClick={() => handleDelete(j)}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
