import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import JobForm from "../components/JobForm.jsx";
import { createJob, getJob, updateJob } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";

// Used for both "Post a job" (/employer/jobs/new) and "Edit job" (/employer/jobs/:id/edit)
export default function JobEditor() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const { user } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const [job, setJob] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isEdit) getJob(id).then(setJob).catch((err) => setError(err.message));
  }, [id, isEdit]);

  async function handleSubmit(data) {
    if (isEdit) {
      await updateJob(id, data);
      toast("Job updated");
    } else {
      await createJob(data);
      toast("Job posted");
    }
    navigate("/dashboard");
  }

  return (
    <div className="container narrow">
      <p className="crumbs"><Link to="/dashboard">Dashboard</Link> / {isEdit ? "Edit job" : "Post a job"}</p>
      <h1 className="page-title">{isEdit ? "Edit job" : "Post a new job"}</h1>
      {error && <p className="error">{error}</p>}
      {isEdit && !job && !error ? (
        <p className="muted">Loading…</p>
      ) : (
        <JobForm
          initial={job}
          defaultCompany={user.company}
          onSubmit={handleSubmit}
          submitLabel={isEdit ? "Save changes" : "Post job"}
        />
      )}
    </div>
  );
}
