import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import CompanyLogo from "../components/CompanyLogo.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import { applyToJob, getJob, getMyApplications } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { formatDate, formatSalary, isExpired, timeAgo } from "../utils.js";

export default function JobDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const location = useLocation();
  const toast = useToast();
  const [job, setJob] = useState(null);
  const [myApplication, setMyApplication] = useState(null);
  const [coverNote, setCoverNote] = useState("");
  const [error, setError] = useState("");
  const [notFound, setNotFound] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setJob(null);
    getJob(id).then(setJob).catch(() => setNotFound(true));
  }, [id]);

  // Has this job seeker already applied?
  useEffect(() => {
    if (user?.role !== "jobseeker") return;
    getMyApplications()
      .then((list) => setMyApplication(list.find((a) => a.job?._id === id) || null))
      .catch(() => {});
  }, [id, user]);

  async function handleApply(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await applyToJob({ jobId: id, coverNote });
      toast("Application submitted. Good luck!");
      const list = await getMyApplications();
      setMyApplication(list.find((a) => a.job?._id === id) || null);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (notFound) {
    return (
      <div className="container empty">
        <p className="empty-title">Job not found</p>
        <Link to="/" className="btn primary">Back to jobs</Link>
      </div>
    );
  }
  if (!job) return <div className="container"><p className="muted">Loading…</p></div>;

  const closed = job.status === "closed" || isExpired(job);

  return (
    <div className="container">
      <p className="crumbs"><Link to="/">Jobs</Link> / {job.category} / {job.title}</p>

      <div className="detail-layout">
        <article className="panel">
          <div className="detail-head">
            <CompanyLogo name={job.company} size="lg" />
            <div>
              <h1>{job.title}</h1>
              <p className="jc-company">{job.company} · {job.location}</p>
              <div className="tag-row">
                <span className="tag">{job.type}</span>
                <span className="tag">{job.experience}</span>
                <span className="tag soft">{job.category}</span>
                {closed && <span className="tag closed">Closed</span>}
              </div>
            </div>
          </div>

          <dl className="facts">
            <div><dt>Salary</dt><dd>{formatSalary(job.salaryMin, job.salaryMax)}</dd></div>
            <div><dt>Openings</dt><dd>{job.openings}</dd></div>
            <div><dt>Posted</dt><dd>{timeAgo(job.createdAt)}</dd></div>
            <div><dt>Apply by</dt><dd>{job.deadline ? formatDate(job.deadline) : "Open until filled"}</dd></div>
          </dl>

          <h2>About the role</h2>
          <p className="prewrap">{job.description}</p>

          {job.requirements && (
            <>
              <h2>Requirements</h2>
              <ul className="req-list">
                {job.requirements.split("\n").filter(Boolean).map((r, i) => <li key={i}>{r}</li>)}
              </ul>
            </>
          )}

          {job.skills.length > 0 && (
            <>
              <h2>Skills</h2>
              <div className="tag-row">{job.skills.map((s) => <span key={s} className="tag soft">{s}</span>)}</div>
            </>
          )}
        </article>

        <aside className="panel apply-panel">
          {closed ? (
            <>
              <h2>Applications closed</h2>
              <p className="muted">This job is no longer accepting applications.</p>
              <Link to="/" className="btn ghost wide">Browse other jobs</Link>
            </>
          ) : !user ? (
            <>
              <h2>Interested in this job?</h2>
              <p className="muted">Log in or create a free account to apply.</p>
              <Link to="/login" state={{ from: location.pathname }} className="btn primary wide">Log in to apply</Link>
              <Link to="/register" state={{ from: location.pathname }} className="btn ghost wide">Create account</Link>
            </>
          ) : user.role !== "jobseeker" ? (
            <>
              <h2>{user.role === "employer" ? "Employer account" : "Admin account"}</h2>
              <p className="muted">Only job seekers can apply for jobs.</p>
            </>
          ) : myApplication ? (
            <>
              <h2>You've applied</h2>
              <p>Current status: <StatusBadge status={myApplication.status} /></p>
              <p className="muted small">Applied on {formatDate(myApplication.createdAt)}</p>
              <Link to="/dashboard" className="btn ghost wide">Track in my dashboard</Link>
            </>
          ) : (
            <form onSubmit={handleApply}>
              <h2>Apply for this job</h2>
              <label>Cover note (optional)
                <textarea value={coverNote} onChange={(e) => setCoverNote(e.target.value)} rows={5} maxLength={1000}
                  placeholder="Tell the employer why you're a good fit" />
              </label>
              {error && <p className="error" role="alert">{error}</p>}
              <button className="btn cta wide" disabled={busy}>{busy ? "Submitting…" : "Apply now"}</button>
              <p className="muted small">Your profile (headline, skills, resume link) is shared with the employer.</p>
            </form>
          )}
        </aside>
      </div>
    </div>
  );
}
