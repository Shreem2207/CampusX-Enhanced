// Same layout for all 3 dashboards: sidebar on the left, page on the right.
// The page itself comes from the nested route (Outlet).
import { Suspense } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { DASHBOARD_LINKS, ROLE_LABEL } from "../config";
import PageLoader from "./PageLoader";

function DashboardLayout({ role }) {
  const { user } = useAuth();

  return (
    <div className="container dashboard">
      <aside className="dash-sidebar">
        <div className="dash-profile">
          <div className="dash-avatar">{user.name.charAt(0).toUpperCase()}</div>
          <div>
            <b>{user.name.split(" ")[0]}</b>
            <span>{ROLE_LABEL[role]}</span>
          </div>
        </div>

        <nav className="dash-nav">
          {DASHBOARD_LINKS[role].map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) => "dash-link" + (isActive ? " active" : "")}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <section className="dash-content">
        <Suspense fallback={<PageLoader />}>
          <Outlet />
        </Suspense>
      </section>
    </div>
  );
}

export default DashboardLayout;
