import { useEffect, useMemo, useState } from "react";
import Navbar from "../components/Navbar";
import API from "../api";

const initialBooking = {
  resourceId: "",
  date: "",
  startTime: "",
  endTime: "",
  userEmail: "",
  purpose: ""
};

function AddBooking() {
  const [booking, setBooking] = useState(initialBooking);
  const [resources, setResources] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [category, setCategory] = useState("All");
  const [capacity, setCapacity] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("info");
  const [loading, setLoading] = useState(false);

  const showMessage = (text, type = "info") => {
    setMessage(text);
    setMessageType(type);
  };

  useEffect(() => {
    API.get("/resources")
      .then((res) => setResources(res.data))
      .catch((error) => {
        console.log(error);
        showMessage("Could not load resources from the backend.", "error");
      });
  }, []);

  useEffect(() => {
    const params = {
      category,
      capacity: capacity || undefined,
      date: booking.date || undefined,
      startTime: booking.startTime || undefined,
      endTime: booking.endTime || undefined
    };

    API.get("/resources/recommendations", { params })
      .then((res) => setRecommendations(res.data))
      .catch((error) => console.log(error));
  }, [booking.date, booking.startTime, booking.endTime, capacity, category]);

  const categories = useMemo(
    () => ["All", ...new Set(resources.map((resource) => resource.category).filter(Boolean))],
    [resources]
  );

  const visibleResources = resources.filter((resource) => {
    const categoryMatch = category === "All" || resource.category === category;
    const capacityMatch = !capacity || !resource.capacity || resource.capacity >= Number(capacity);
    return categoryMatch && capacityMatch;
  });

  const updateBooking = (field, value) => {
    setBooking((current) => ({
      ...current,
      [field]: value
    }));
  };

  const checkAvailability = async () => {
    if (!booking.resourceId || !booking.date || !booking.startTime || !booking.endTime) {
      showMessage("Select a resource, date, start time and end time first.", "error");
      return false;
    }

    try {
      const res = await API.get("/bookings/availability", {
        params: {
          resourceId: booking.resourceId,
          date: booking.date,
          startTime: booking.startTime,
          endTime: booking.endTime
        }
      });

      showMessage(
        res.data.available ? "This slot is available." : "This slot is already booked.",
        res.data.available ? "success" : "error"
      );

      return res.data.available;
    } catch (error) {
      showMessage(error.response?.data?.message || "Availability check failed.", "error");
      return false;
    }
  };

  const saveBooking = async () => {
    setLoading(true);

    try {
      const available = await checkAvailability();
      if (!available) {
        return;
      }

      await API.post("/bookings", booking);

      showMessage("Booking added successfully.", "success");
      setBooking(initialBooking);
    } catch (error) {
      showMessage(error.response?.data?.message || "Booking failed.", "error");
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  const selectRecommendation = (resourceId) => {
    updateBooking("resourceId", String(resourceId));
    showMessage("Recommended resource selected.", "success");
  };

  return (
    <>
      <Navbar />

      <div className="booking-page">
        <div className="booking-layout">
          <div className="booking-form">
            <h2>Book Resource</h2>

            <label className="time-label">Category</label>
            <select value={category} onChange={(event) => setCategory(event.target.value)}>
              {categories.map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>

            <label className="time-label">Minimum Capacity</label>
            <input
              type="number"
              min="1"
              placeholder="Optional"
              value={capacity}
              onChange={(event) => setCapacity(event.target.value)}
            />

            <label className="time-label">Resource</label>
            <select
              value={booking.resourceId}
              onChange={(event) => updateBooking("resourceId", event.target.value)}
            >
              <option value="">Select a resource</option>
              {visibleResources.map((resource) => (
                <option key={resource.id} value={resource.id}>
                  {resource.name} ({resource.category}, capacity {resource.capacity || "N/A"})
                </option>
              ))}
            </select>

            <label className="time-label">Booking Date</label>
            <input
              type="date"
              value={booking.date}
              onChange={(event) => updateBooking("date", event.target.value)}
            />

            <label className="time-label">Start Time</label>
            <input
              type="time"
              value={booking.startTime}
              onChange={(event) => updateBooking("startTime", event.target.value)}
            />

            <label className="time-label">End Time</label>
            <input
              type="time"
              value={booking.endTime}
              onChange={(event) => updateBooking("endTime", event.target.value)}
            />

            <label className="time-label">Booked By</label>
            <input
              type="email"
              placeholder="name@example.com"
              value={booking.userEmail}
              onChange={(event) => updateBooking("userEmail", event.target.value)}
            />

            <label className="time-label">Purpose</label>
            <input
              placeholder="Meeting, lab session, workshop..."
              value={booking.purpose}
              onChange={(event) => updateBooking("purpose", event.target.value)}
            />

            {message && <div className={`notice ${messageType}`}>{message}</div>}

            <div className="form-actions">
              <button type="button" className="secondary-btn" onClick={checkAvailability}>
                Check Availability
              </button>
              <button type="button" onClick={saveBooking} disabled={loading}>
                {loading ? "Booking..." : "Book Resource"}
              </button>
            </div>
          </div>

          <aside className="recommendation-panel">
            <h3>Recommended Resources</h3>
            <p>Best matches based on category, capacity and the selected time slot.</p>

            <div className="recommendation-list">
              {recommendations.map((resource) => (
                <button
                  type="button"
                  className="recommendation-item"
                  key={resource.id}
                  onClick={() => selectRecommendation(resource.id)}
                >
                  <strong>{resource.name}</strong>
                  <span>{resource.category} - capacity {resource.capacity || "N/A"}</span>
                  <small>{resource.location || "Location not set"}</small>
                </button>
              ))}
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}

export default AddBooking;
