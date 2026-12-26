import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Navbar({ theme, onToggleTheme }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/");
  }

  return (
    <header className="navbar">
      <div className="container nav-inner">
        <Link to="/" className="brand"><span className="brand-mark">CB</span> CareerBridge</Link>

        <nav className="nav-links" aria-label="Main">
          <NavLink to="/" end>Find jobs</NavLink>
          {user?.role === "employer" && <NavLink to="/employer/jobs/new">Post a job</NavLink>}
          {user && user.role !== "admin" && <NavLink to="/dashboard">Dashboard</NavLink>}
          {user?.role === "admin" && <NavLink to="/admin">Admin</NavLink>}
        </nav>

        <div className="nav-right">
          <button className="icon-btn" onClick={onToggleTheme} aria-label="Switch colour theme">
            {theme === "dark" ? "☀️" : "🌙"}
          </button>
          {user ? (
            <>
              <span className="hello">{user.name.split(" ")[0]} <em>({user.role === "jobseeker" ? "Job seeker" : user.role})</em></span>
              <button className="btn ghost sm" onClick={handleLogout}>Log out</button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn ghost sm">Log in</Link>
              <Link to="/register" className="btn primary sm">Sign up</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
