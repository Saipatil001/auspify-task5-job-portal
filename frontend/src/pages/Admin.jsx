import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { deleteJob, getAdminJobs, getAdminStats, getAdminUsers, setUserBlocked } from "../api.js";
import { useToast } from "../context/ToastContext.jsx";
import { formatDate } from "../utils.js";

export default function Admin() {
  const toast = useToast();
  const [tab, setTab] = useState("users");
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [roleFilter, setRoleFilter] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      setError("");
      const [s, u, j] = await Promise.all([getAdminStats(), getAdminUsers(), getAdminJobs()]);
      setStats(s);
      setUsers(u);
      setJobs(j);
    } catch (err) {
      setError(err.message);
    }
  }, []);
  useEffect(() => { load(); }, [load]);

  async function handleBlock(u) {
    const blocking = !u.isBlocked;
    if (blocking && !window.confirm(`Block ${u.name}? They won't be able to log in.`)) return;
    try {
      await setUserBlocked(u._id, blocking);
      toast(blocking ? `${u.name} blocked` : `${u.name} unblocked`);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDeleteJob(j) {
    if (!window.confirm(`Remove "${j.title}" and its applications?`)) return;
    try {
      await deleteJob(j._id);
      toast("Job removed");
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  const shownUsers = roleFilter ? users.filter((u) => u.role === roleFilter) : users;

  return (
    <div className="container">
      <h1 className="page-title">Admin dashboard</h1>
      {error && <p className="error">{error}</p>}

      <section className="stats five" aria-label="Platform summary">
        <div className="stat"><span className="stat-num">{stats?.seekers ?? "–"}</span><span className="stat-label">Job seekers</span></div>
        <div className="stat"><span className="stat-num">{stats?.employers ?? "–"}</span><span className="stat-label">Employers</span></div>
        <div className="stat"><span className="stat-num">{stats?.openJobs ?? "–"}</span><span className="stat-label">Open jobs</span></div>
        <div className="stat"><span className="stat-num">{stats?.applications ?? "–"}</span><span className="stat-label">Applications</span></div>
        <div className="stat"><span className="stat-num">{stats?.hired ?? "–"}</span><span className="stat-label">Hired</span></div>
      </section>

      <div className="tabs" role="tablist">
        <button role="tab" aria-selected={tab === "users"} className={tab === "users" ? "tab active" : "tab"} onClick={() => setTab("users")}>Users ({users.length})</button>
        <button role="tab" aria-selected={tab === "jobs"} className={tab === "jobs" ? "tab active" : "tab"} onClick={() => setTab("jobs")}>Jobs ({jobs.length})</button>
      </div>

      {tab === "users" ? (
        <div className="panel">
          <div className="list-head">
            <h2>Users</h2>
            <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} aria-label="Filter by role">
              <option value="">All roles</option>
              <option value="jobseeker">Job seekers</option>
              <option value="employer">Employers</option>
              <option value="admin">Admins</option>
            </select>
          </div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Name</th><th>Role</th><th>Joined</th><th>Status</th><th><span className="sr-only">Actions</span></th></tr></thead>
              <tbody>
                {shownUsers.map((u) => (
                  <tr key={u._id}>
                    <td><strong>{u.name}</strong><div className="muted small">{u.email}{u.company ? ` · ${u.company}` : ""}</div></td>
                    <td><span className="tag soft">{u.role === "jobseeker" ? "Job seeker" : u.role}</span></td>
                    <td className="small">{formatDate(u.createdAt)}</td>
                    <td><span className={`badge ${u.isBlocked ? "status-rejected" : "status-hired"}`}>{u.isBlocked ? "Blocked" : "Active"}</span></td>
                    <td className="row-actions">
                      {u.role !== "admin" && (
                        <button className={u.isBlocked ? "link" : "link danger"} onClick={() => handleBlock(u)}>
                          {u.isBlocked ? "Unblock" : "Block"}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="panel">
          <h2>All jobs</h2>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Job</th><th>Employer</th><th>Status</th><th>Posted</th><th><span className="sr-only">Actions</span></th></tr></thead>
              <tbody>
                {jobs.map((j) => (
                  <tr key={j._id}>
                    <td><Link to={`/jobs/${j._id}`} className="jc-title small-title">{j.title}</Link><div className="muted small">{j.location} · {j.type}</div></td>
                    <td>{j.company}<div className="muted small">{j.employer?.email}</div></td>
                    <td><span className={`badge ${j.status === "open" ? "status-hired" : "status-rejected"}`}>{j.status === "open" ? "Open" : "Closed"}</span></td>
                    <td className="small">{formatDate(j.createdAt)}</td>
                    <td className="row-actions"><button className="link danger" onClick={() => handleDeleteJob(j)}>Remove</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
