import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import { useNavigate } from "react-router-dom";
import API from "../api";

function Dashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    resources: 0,
    bookings: 0,
    todayBookings: 0
  });
  const [recentBookings, setRecentBookings] = useState([]);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [resourceRes, bookingRes, recentRes] = await Promise.all([
          API.get("/resources"),
          API.get("/bookings"),
          API.get("/bookings/recent")
        ]);

        const today = new Date().toISOString().split("T")[0];

        setStats({
          resources: resourceRes.data.length,
          bookings: bookingRes.data.length,
          todayBookings: bookingRes.data.filter((booking) => booking.date === today).length
        });
        setRecentBookings(recentRes.data);
      } catch (error) {
        console.log(error);
      }
    };

    loadDashboard();
  }, []);

  return (
    <>
      <Navbar />

      <div className="dashboard-container">
        <div className="welcome-section">
          <h1>Resource Booking System</h1>
          <p>Manage resources, track reservations and prevent slot conflicts.</p>
        </div>

        <div className="cards">
          <div className="card" onClick={() => navigate("/resources")}>
            <div className="metric">{stats.resources}</div>
            <h3>Active Resources</h3>
          </div>

          <div className="card" onClick={() => navigate("/history")}>
            <div className="metric">{stats.bookings}</div>
            <h3>Total Bookings</h3>
          </div>

          <div className="card" onClick={() => navigate("/history")}>
            <div className="metric">{stats.todayBookings}</div>
            <h3>Bookings Today</h3>
          </div>

          <div className="card" onClick={() => navigate("/addbooking")}>
            <div className="metric">+</div>
            <h3>Reserve Resource</h3>
          </div>
        </div>

        <div className="quick-actions">
          <h2>Quick Actions</h2>

          <div className="action-buttons">
            <button className="action-btn" onClick={() => navigate("/addbooking")}>
              Book Resource
            </button>

            <button className="action-btn" onClick={() => navigate("/resources")}>
              View Resources
            </button>

            <button className="action-btn" onClick={() => navigate("/manage-resources")}>
              Manage Resources
            </button>
          </div>
        </div>

        <div className="activity-section">
          <h2>Recent Activity</h2>

          {recentBookings.map((booking) => (
            <div className="activity-card" key={booking.id}>
              {booking.resourceName || `Resource ${booking.resourceId}`} booked for {booking.date} at {booking.slot}
            </div>
          ))}

          {recentBookings.length === 0 && (
            <div className="activity-card">No recent bookings yet.</div>
          )}
        </div>
      </div>
    </>
  );
}

export default Dashboard;
