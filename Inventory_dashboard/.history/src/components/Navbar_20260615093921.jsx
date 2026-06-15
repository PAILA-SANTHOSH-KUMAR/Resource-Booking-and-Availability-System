import { Link } from "react-router-dom";
import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";

function Navbar() {

  const { user, logout } =
    useContext(AuthContext);

  return (

    <nav className="navbar">

      <h2>Resource Booking</h2>

      <div className="nav-links">

        <Link to="/dashboard">
          Dashboard
        </Link>

        <Link to="/resources">
          Resources
        </Link>

        <Link to="/addbooking">
          Book
        </Link>

        <Link to="/history">
          History
        </Link>

        {user?.role === "ADMIN" && (
          <Link to="/manage-resources">
            Manage
          </Link>
        )}

      </div>

      <div className="profile-section">

        <Link to="/profile">
          👤 {user?.name || "User"}
        </Link>

        <span className="role-badge">
          {user?.role}
        </span>

        <button
          className="logout-btn"
          onClick={logout}
        >
          Logout
        </button>

      </div>

    </nav>
  );
}

export default Navbar;