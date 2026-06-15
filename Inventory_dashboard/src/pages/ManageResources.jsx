import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import API from "../api";

const emptyResource = {
  name: "",
  category: "",
  capacity: "",
  location: "",
  description: ""
};

function ManageResources() {
  const [resources, setResources] = useState([]);
  const [resource, setResource] = useState(emptyResource);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("info");

  const showMessage = (text, type = "info") => {
    setMessage(text);
    setMessageType(type);
  };

  const fetchResources = async () => {
    try {
      const res = await API.get("/resources");
      setResources(res.data);
    } catch (error) {
      console.log(error);
      showMessage("Could not load resources.", "error");
    }
  };

  useEffect(() => {
    API.get("/resources")
      .then((res) => setResources(res.data))
      .catch((error) => {
        console.log(error);
        setMessage("Could not load resources.");
        setMessageType("error");
      });
  }, []);

  const updateField = (field, value) => {
    setResource((current) => ({
      ...current,
      [field]: value
    }));
  };

  const addResource = async () => {
    try {
      await API.post("/resources", {
        ...resource,
        capacity: resource.capacity ? Number(resource.capacity) : null
      });

      setResource(emptyResource);
      showMessage("Resource added.", "success");
      fetchResources();
    } catch (error) {
      console.log(error);
      showMessage(error.response?.data?.message || "Could not add resource.", "error");
    }
  };

  const deleteResource = async (id) => {
    try {
      await API.delete(`/resources/${id}`);
      showMessage("Resource removed from active listing.", "success");
      fetchResources();
    } catch (error) {
      console.log(error);
      showMessage("Could not delete resource.", "error");
    }
  };

  return (
    <>
      <Navbar />

      <div className="manage-resource-container">
        <div className="page-heading">
          <h2>Manage Resources</h2>
          <p>Add rooms, labs, equipment and halls that users can reserve.</p>
        </div>

        <div className="manage-layout">
          <div className="resource-form">
            <input
              placeholder="Resource name"
              value={resource.name}
              onChange={(event) => updateField("name", event.target.value)}
            />

            <input
              placeholder="Category, e.g. Room, Lab, Equipment"
              value={resource.category}
              onChange={(event) => updateField("category", event.target.value)}
            />

            <input
              type="number"
              min="1"
              placeholder="Capacity"
              value={resource.capacity}
              onChange={(event) => updateField("capacity", event.target.value)}
            />

            <input
              placeholder="Location"
              value={resource.location}
              onChange={(event) => updateField("location", event.target.value)}
            />

            <input
              placeholder="Description"
              value={resource.description}
              onChange={(event) => updateField("description", event.target.value)}
            />

            {message && <div className={`notice ${messageType}`}>{message}</div>}

            <button onClick={addResource}>Add Resource</button>
          </div>

          <div className="resource-list">
            {resources.map((item) => (
              <div className="resource-item" key={item.id}>
                <div>
                  <h3>{item.name}</h3>
                  <p>{item.category} - capacity {item.capacity || "N/A"}</p>
                  <p>{item.location || "Location not set"}</p>
                </div>

                <button className="delete-btn compact" onClick={() => deleteResource(item.id)}>
                  Delete
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

export default ManageResources;
