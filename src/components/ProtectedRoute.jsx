// Only lets the given roles open the pages inside it
import { Link, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { DASHBOARD_PATH } from "../config";

function ProtectedRoute({ roles }) {
  const { user, openLogin } = useAuth();

  if (!user) {
    return (
      <div className="container gate-box">
        <h2>Please log in</h2>
        <p>You need to log in to see this page.</p>
        <button className="primary-button" onClick={openLogin}>
          Log in
        </button>
      </div>
    );
  }

  if (!roles.includes(user.role)) {
    return (
      <div className="container gate-box">
        <h2>This page is not for your account</h2>
        <p>Your account type cannot open this page.</p>
        <Link className="primary-button" to={DASHBOARD_PATH[user.role]}>
          Go to my dashboard
        </Link>
      </div>
    );
  }

  return <Outlet />;
}

export default ProtectedRoute;
