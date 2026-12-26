import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function AuthPage({ mode }) {
  const isLogin = mode === "login";
  const { user, login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [role, setRole] = useState("jobseeker");
  const [form, setForm] = useState({ name: "", email: "", password: "", company: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      if (isLogin) await login({ email: form.email, password: form.password });
      else await register({ ...form, role });
      // Go back to where they came from, otherwise to their dashboard
      navigate(location.state?.from || "/dashboard", { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="container auth-wrap">
      <form className="panel auth-card" onSubmit={handleSubmit}>
        <h1>{isLogin ? "Welcome back" : "Create your account"}</h1>
        <p className="muted">{isLogin ? "Log in to apply for jobs or manage your listings." : "Join CareerBridge for free."}</p>

        {!isLogin && (
          <div className="role-pick" role="group" aria-label="I am a">
            <button type="button" className={role === "jobseeker" ? "role-btn active" : "role-btn"} onClick={() => setRole("jobseeker")}>
              🎓 Job seeker<small>Find and apply for jobs</small>
            </button>
            <button type="button" className={role === "employer" ? "role-btn active" : "role-btn"} onClick={() => setRole("employer")}>
              🏢 Employer<small>Post jobs and hire</small>
            </button>
          </div>
        )}

        {!isLogin && (
          <label>Full name
            <input name="name" value={form.name} onChange={handleChange} required autoComplete="name" />
          </label>
        )}
        {!isLogin && role === "employer" && (
          <label>Company name
            <input name="company" value={form.company} onChange={handleChange} required maxLength={80} />
          </label>
        )}
        <label>Email
          <input type="email" name="email" value={form.email} onChange={handleChange} required autoComplete="email" />
        </label>
        <label>Password
          <input type="password" name="password" value={form.password} onChange={handleChange} required
            minLength={isLogin ? undefined : 6} autoComplete={isLogin ? "current-password" : "new-password"} />
          {!isLogin && <span className="hint">At least 6 characters</span>}
        </label>

        {error && <p className="error" role="alert">{error}</p>}
        <button className="btn primary wide" disabled={busy}>
          {busy ? "Please wait…" : isLogin ? "Log in" : "Create account"}
        </button>

        <p className="switch">
          {isLogin ? <>New here? <Link to="/register" state={location.state}>Create an account</Link></>
                   : <>Already registered? <Link to="/login" state={location.state}>Log in</Link></>}
        </p>
      </form>
    </div>
  );
}
