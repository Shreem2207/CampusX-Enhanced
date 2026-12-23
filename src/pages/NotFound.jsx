import { Link } from "react-router-dom";

function NotFound() {
  return (
    <div className="container gate-box">
      <h2>404 - Page not found</h2>
      <p>The page you are looking for does not exist.</p>
      <Link className="primary-button" to="/">
        Go to home
      </Link>
    </div>
  );
}

export default NotFound;
