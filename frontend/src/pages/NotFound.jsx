import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="container empty">
      <p className="empty-title">Page not found</p>
      <Link to="/" className="btn primary">Back to jobs</Link>
    </div>
  );
}
