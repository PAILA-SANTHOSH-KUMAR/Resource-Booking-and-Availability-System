import { useEffect, useMemo, useState } from "react";
import Navbar from "../components/Navbar";
import API from "../api";

function Resources() {
  const [resources, setResources] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    Promise.all([
      API.get("/resources"),
      API.get("/bookings")
    ])
      .then(([resourceRes, bookingRes]) => {
        setResources(resourceRes.data);
        setBookings(bookingRes.data);
        setMessage("");
      })
      .catch((error) => {
        console.log(error);
        setMessage("Could not load resources. Check that the backend is running on port 7500.");
      });
  }, []);

  const categories = useMemo(
    () => ["All", ...new Set(resources.map((resource) => resource.category).filter(Boolean))],
    [resources]
  );

  const today = new Date().toISOString().split("T")[0];

  const filteredResources = resources.filter((resource) => {
    const matchesCategory = category === "All" || resource.category === category;
    const matchesSearch = resource.name.toLowerCase().includes(search.toLowerCase())
      || resource.location?.toLowerCase().includes(search.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  const isBookedToday = (resourceId) =>
    bookings.some((booking) => String(booking.resourceId) === String(resourceId) && booking.date === today);

  return (
    <>
      <Navbar />

      <div className="resources-page">
        <div className="page-heading">
          <h2>Available Resources</h2>
          <p>Browse rooms, labs, halls and equipment by category.</p>
        </div>

        <div className="toolbar">
          <input
            placeholder="Search by name or location"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          <select value={category} onChange={(event) => setCategory(event.target.value)}>
            {categories.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
        </div>

        {message && <div className="notice error">{message}</div>}

        <div className="resource-grid">
          {filteredResources.map((resource) => {
            const bookedToday = isBookedToday(resource.id);

            return (
              <div className="resource-card" key={resource.id}>
                <div className="card-topline">
                  <span>{resource.category}</span>
                  <span className={bookedToday ? "status booked" : "status available"}>
                    {bookedToday ? "Booked today" : "Open today"}
                  </span>
                </div>

                <h3>{resource.name}</h3>
                <p>{resource.description || "Shared campus resource"}</p>

                <div className="resource-meta">
                  <span>Capacity: {resource.capacity || "N/A"}</span>
                  <span>{resource.location || "Location not set"}</span>
                </div>
              </div>
            );
          })}
        </div>

        {!message && filteredResources.length === 0 && (
          <div className="empty-state">No resources match your filters.</div>
        )}
      </div>
    </>
  );
}

export default Resources;
