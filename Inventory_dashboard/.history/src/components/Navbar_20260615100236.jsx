import { Link, useNavigate } from "react-router-dom";

function Navbar() {

  const navigate = useNavigate();

  const user = JSON.parse(
    localStorage.getItem("user")
  );

  const logout = () => {

    localStorage.removeItem("token");
    localStorage.removeItem("user");

    navigate("/");
  };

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
          {user?.role || "USER"}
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