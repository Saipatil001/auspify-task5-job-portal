import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import StatusBadge from "../components/StatusBadge.jsx";
import { getJobApplications, setApplicationStatus } from "../api.js";
import { useToast } from "../context/ToastContext.jsx";
import { APP_STATUSES, formatDate } from "../utils.js";

export default function Applicants() {
  const { id } = useParams();
  const toast = useToast();
  const [data, setData] = useState(null);
  const [filter, setFilter] = useState("");
  const [error, setError] = useState("");

  async function load() {
    try {
      setData(await getJobApplications(id));
    } catch (err) {
      setError(err.message);
    }
  }
  useEffect(() => { load(); }, [id]);

  async function changeStatus(application, status) {
    try {
      await setApplicationStatus(application._id, status);
      toast(`${application.applicant.name} marked ${status}`);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  if (error && !data) return <div className="container"><p className="error">{error}</p></div>;
  if (!data) return <div className="container"><p className="muted">Loading…</p></div>;

  const shown = filter ? data.applications.filter((a) => a.status === filter) : data.applications;

  return (
    <div className="container">
      <p className="crumbs"><Link to="/dashboard">Dashboard</Link> / Applicants</p>
      <h1 className="page-title">{data.job.title}</h1>
      <p className="muted">{data.applications.length} {data.applications.length === 1 ? "applicant" : "applicants"}</p>

      <div className="chips" role="group" aria-label="Filter by status">
        <button className={filter === "" ? "chip active" : "chip"} onClick={() => setFilter("")}>All</button>
        {APP_STATUSES.map((s) => (
          <button key={s} className={filter === s ? "chip active" : "chip"} onClick={() => setFilter(s)}>
            {s} ({data.applications.filter((a) => a.status === s).length})
          </button>
        ))}
      </div>

      {error && <p className="error">{error}</p>}

      {shown.length === 0 ? (
        <div className="empty"><p className="empty-title">No applicants to show</p></div>
      ) : (
        <ul className="applicant-list">
          {shown.map((a) => {
            const p = a.applicant.profile || {};
            return (
              <li key={a._id} className="panel applicant">
                <div className="applicant-head">
                  <div>
                    <strong className="applicant-name">{a.applicant.name}</strong>
                    {p.headline && <p className="muted small">{p.headline}</p>}
                  </div>
                  <StatusBadge status={a.status} />
                </div>

                <p className="small">
                  <a href={`mailto:${a.applicant.email}`}>{a.applicant.email}</a>
                  {p.phone && <> · {p.phone}</>}
                  {p.location && <> · {p.location}</>}
                  {" · "}Applied {formatDate(a.createdAt)}
                </p>

                {p.skills?.length > 0 && (
                  <div className="tag-row">{p.skills.map((s) => <span key={s} className="tag soft">{s}</span>)}</div>
                )}
                {a.coverNote && <blockquote className="cover-note">{a.coverNote}</blockquote>}
                {p.resumeUrl && <p className="small"><a href={p.resumeUrl} target="_blank" rel="noreferrer">View resume ↗</a></p>}

                <div className="decision-row">
                  <button className="btn ghost sm" disabled={a.status === "Shortlisted"} onClick={() => changeStatus(a, "Shortlisted")}>Shortlist</button>
                  <button className="btn ghost sm" disabled={a.status === "Hired"} onClick={() => changeStatus(a, "Hired")}>Hire</button>
                  <button className="btn ghost sm danger-btn" disabled={a.status === "Rejected"} onClick={() => changeStatus(a, "Rejected")}>Reject</button>
                  {a.status !== "Applied" && <button className="link" onClick={() => changeStatus(a, "Applied")}>Reset</button>}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
