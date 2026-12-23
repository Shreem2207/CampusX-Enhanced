import { useEffect, useState } from "react";
import { NavLink, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { DASHBOARD_PATH, ROLES } from "../config";
import NotificationBell from "./NotificationBell";

function Navbar() {
  const { user, openLogin, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [exploreActive, setExploreActive] = useState(false);

  // highlight "Explore" when the clubs section reaches the top of the screen
  useEffect(() => {
    if (location.pathname !== "/") {
      setExploreActive(false);
      return undefined;
    }

    function checkScroll() {
      const section = document.getElementById("explore-clubs");
      if (!section) return;
      setExploreActive(section.getBoundingClientRect().top <= 140);
    }

    checkScroll();
    window.addEventListener("scroll", checkScroll);
    window.addEventListener("resize", checkScroll);

    return () => {
      window.removeEventListener("scroll", checkScroll);
      window.removeEventListener("resize", checkScroll);
    };
  }, [location.pathname]);

  function goToExplore(e) {
    e.preventDefault();

    if (location.pathname === "/") {
      document.getElementById("explore-clubs")?.scrollIntoView({ behavior: "smooth" });
    } else {
      navigate("/", { state: { scrollTo: "explore-clubs" } });
    }
  }

  function handleLogout() {
    logout();
    navigate("/");
  }

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <button className="navbar-logo logo-button" onClick={() => navigate("/")}>
          <div className="navbar-logo-mark">C</div>
          <div className="navbar-logo-text">CAMPUSX</div>
        </button>

        <nav className="navbar-links">
          <NavLink
            to="/"
            end
            className={({ isActive }) => "navbar-link" + (isActive && !exploreActive ? " active" : "")}
          >
            Home
          </NavLink>

          <NavLink
            to="/events"
            className={({ isActive }) => "navbar-link" + (isActive ? " active" : "")}
          >
            Upcoming Events
          </NavLink>

          <button
            type="button"
            className={"navbar-link" + (exploreActive ? " active" : "")}
            onClick={goToExplore}
          >
            Explore
          </button>
        </nav>

        <div className="navbar-account">
          {user ? (
            <>
              {user.role === ROLES.student && <NotificationBell username={user.username} />}

              <span className="nav-welcome">Hi, {user.name.split(" ")[0]}</span>

              <button className="nav-cta" onClick={() => navigate(DASHBOARD_PATH[user.role])}>
                My dashboard
              </button>

              {user.role === ROLES.student && (
                <button className="nav-login" onClick={() => navigate("/create-club")}>
                  + Create club
                </button>
              )}

              <button className="nav-logout" onClick={handleLogout}>
                Log out
              </button>
            </>
          ) : (
            <>
              <button className="nav-login" onClick={openLogin}>
                Log in
              </button>

              <button className="nav-cta" onClick={openLogin}>
                Get started <span>→</span>
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

export default Navbar;
