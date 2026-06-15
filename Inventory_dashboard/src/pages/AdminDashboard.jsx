import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";

function AdminDashboard() {
  const navigate = useNavigate();

  return (
    <>
      <Navbar />

      <div className="admin-container">
        <div className="page-heading">
          <h2>Admin Panel</h2>
          <p>Maintain resources and audit reservation activity.</p>
        </div>

        <div className="admin-cards">
          <button className="admin-card" onClick={() => navigate("/manage-resources")}>
            <h3>Manage Resources</h3>
            <p>Create and remove reservable assets.</p>
          </button>

          <button className="admin-card" onClick={() => navigate("/history")}>
            <h3>View Bookings</h3>
            <p>Review all reservations.</p>
          </button>

          <button className="admin-card" onClick={() => navigate("/resources")}>
            <h3>Availability Board</h3>
            <p>Browse active resource categories.</p>
          </button>
        </div>
      </div>
    </>
  );
}

export default AdminDashboard;
