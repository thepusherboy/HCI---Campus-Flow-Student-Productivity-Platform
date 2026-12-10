import { Link } from "react-router-dom";

// Shown for any address that has no route
export default function NotFound() {
  return (
    <div className="empty-box">
      <h1 className="page-title">Page not found</h1>
      <p>The address you opened does not exist.</p>
      <Link to="/" className="btn btn-primary">
        Back to the dashboard
      </Link>
    </div>
  );
}
