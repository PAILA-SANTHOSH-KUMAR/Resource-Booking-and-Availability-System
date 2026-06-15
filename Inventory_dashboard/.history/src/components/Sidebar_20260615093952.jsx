import { Link } from "react-router-dom";

function Sidebar() {

  const user =
    JSON.parse(
      localStorage.getItem("user")
    );

  return (

    <div className="sidebar">

      <Link to="/dashboard">
        Dashboard
      </Link>

      <Link to="/resources">
        Resources
      </Link>

      <Link to="/addbooking">
        Book Resource
      </Link>

      <Link to="/history">
        Booking History
      </Link>

      {user?.role === "ADMIN" && (

        <Link to="/manage-resources">
          Manage Resources
        </Link>

      )}

      <Link to="/profile">
        Profile
      </Link>

    </div>
  );
}

export default Sidebar;