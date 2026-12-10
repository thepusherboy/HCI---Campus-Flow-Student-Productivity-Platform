import { Link, NavLink, Outlet } from "react-router-dom";

// NavLink gives the "active" class to the link of the current page.
// Only sections that already exist in this stage are shown in the navbar.
function getLinkClass({ isActive }) {
  return isActive ? "nav-link active" : "nav-link";
}

export default function Layout() {
  return (
    <>
      <header className="navbar">
        <div className="container navbar-inner">
          <Link to="/" className="brand">
            Campus Flow
          </Link>
          <nav aria-label="Main">
            <ul className="nav-list">
              <li>
                <NavLink to="/" end className={getLinkClass}>
                  Dashboard
                </NavLink>
              </li>
              <li>
                <NavLink to="/courses" className={getLinkClass}>
                  Courses
                </NavLink>
              </li>
              <li>
                <NavLink to="/tasks" className={getLinkClass}>
                  Tasks
                </NavLink>
              </li>
              <li>
                <NavLink to="/profile" className={getLinkClass}>
                  Profile
                </NavLink>
              </li>
            </ul>
          </nav>
        </div>
      </header>

      {/* The page that matches the current URL is shown here */}
      <main className="container page">
        <Outlet />
      </main>
    </>
  );
}
