import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import API from "../api";

function BookingHistory() {
  const [bookings, setBookings] = useState([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    API.get("/bookings")
      .then((res) => {
        setBookings(res.data);
        setMessage("");
      })
      .catch((error) => {
        console.log(error);
        setMessage("Could not load booking history.");
      });
  }, []);

  const deleteBooking = async (id) => {
    try {
      await API.delete(`/bookings/${id}`);
      setBookings(bookings.filter((booking) => booking.id !== id));
    } catch (error) {
      console.log(error);
      setMessage("Could not delete this booking.");
    }
  };

  return (
    <>
      <Navbar />

      <div className="history-page">
        <div className="page-heading">
          <h2>Booking History</h2>
          <p>Review reservations and remove slots that are no longer needed.</p>
        </div>

        {message && <div className="notice error">{message}</div>}

        <div className="history-grid">
          {bookings.map((booking) => (
            <div className="history-card" key={booking.id}>
              <h3>{booking.resourceName || `Resource ${booking.resourceId}`}</h3>
              <p>Date: {booking.date}</p>
              <p>Time: {booking.slot || `${booking.startTime} - ${booking.endTime}`}</p>
              <p>Booked by: {booking.userEmail || "Not provided"}</p>
              <p>Purpose: {booking.purpose || "Not provided"}</p>

              <button className="delete-btn" onClick={() => deleteBooking(booking.id)}>
                Delete
              </button>
            </div>
          ))}
        </div>

        {!message && bookings.length === 0 && (
          <div className="empty-state">No bookings have been created yet.</div>
        )}
      </div>
    </>
  );
}

export default BookingHistory;
