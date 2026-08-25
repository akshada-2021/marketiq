import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function Header() {
  const navigate = useNavigate();

  const { user, logout } = useAuth();

  function handleLogout() {
    logout();

    navigate("/login", {
      replace: true,
    });
  }

  return (
    <header className="header">
      <div>
        <h1>Marketing Intelligence</h1>

        <p>
          Monitor your marketing performance and
          discover new opportunities.
        </p>
      </div>

      <div className="header-actions">
        <button
          className="header-button"
          type="button"
          onClick={() => window.location.reload()}
        >
          ↻
        </button>

        <button
          className="header-button"
          type="button"
        >
          🔔
        </button>

        <div className="header-user">
          <div className="header-avatar">
            {user?.email
              ?.charAt(0)
              .toUpperCase() || "A"}
          </div>

          <div>
            <strong>
              {user?.email || "User"}
            </strong>

            <span>Administrator</span>
          </div>

          <button
            className="logout-button"
            type="button"
            onClick={handleLogout}
          >
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}