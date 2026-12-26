import { Link } from "react-router-dom";
import CompanyLogo from "./CompanyLogo.jsx";
import { formatSalary, timeAgo } from "../utils.js";

export default function JobCard({ job }) {
  return (
    <article className="job-card">
      <CompanyLogo name={job.company} />
      <div className="jc-main">
        <Link to={`/jobs/${job._id}`} className="jc-title">{job.title}</Link>
        <p className="jc-company">{job.company} · {job.location}</p>
        <div className="tag-row">
          <span className="tag">{job.type}</span>
          <span className="tag">{job.experience}</span>
          <span className="tag soft">{job.category}</span>
        </div>
        {job.skills.length > 0 && (
          <p className="jc-skills">{job.skills.slice(0, 4).join(" · ")}</p>
        )}
      </div>
      <div className="jc-side">
        <strong className="jc-salary">{formatSalary(job.salaryMin, job.salaryMax)}</strong>
        <span className="muted small">{timeAgo(job.createdAt)}</span>
        <Link to={`/jobs/${job._id}`} className="btn ghost sm">View details</Link>
      </div>
    </article>
  );
}
