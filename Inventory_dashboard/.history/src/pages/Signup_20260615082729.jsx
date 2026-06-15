import { useState } from "react";
import API from "../api";
import { Link, useNavigate } from "react-router-dom";

function Signup() {
  const navigate = useNavigate();

  const [user, setUser] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [message, setMessage] = useState("");
  const [showAlert, setShowAlert] = useState(false);

  const signup = async () => {
    try {
      await API.post("/auth/signup", user);

      setMessage("Registration Successful 🎉");
      setShowAlert(true);

      setTimeout(() => {
        navigate("/");
      }, 1500);
    } catch (err) {
      setMessage(
        err.response?.data?.message ||
          err.response?.data ||
          err.message ||
          "Registration Failed"
      );

      setShowAlert(true);
    }
  };

  return (
    <>
      <div className="signup-page">

        {/* LEFT SECTION */}

        <div className="signup-info">

          <h1>📚 Resource Booking System</h1>

          <p className="tagline">
            A smart platform designed to simplify resource
            reservation and availability management within
            educational institutions.
          </p>

          <div className="features">

            <div className="feature">
              <span>📅</span>
              <div>
                <h3>Easy Resource Booking</h3>
                <p>
                  Reserve classrooms, laboratories,
                  projectors and other resources
                  quickly and efficiently.
                </p>
              </div>
            </div>

            <div className="feature">
              <span>⚡</span>
              <div>
                <h3>Real-Time Availability</h3>
                <p>
                  Check live availability of resources
                  before creating a booking request.
                </p>
              </div>
            </div>

            <div className="feature">
              <span>📖</span>
              <div>
                <h3>Booking History</h3>
                <p>
                  Keep track of all previous and
                  upcoming reservations from one place.
                </p>
              </div>
            </div>

            <div className="feature">
              <span>🛡️</span>
              <div>
                <h3>Admin Management</h3>
                <p>
                  Administrators can monitor resources,
                  manage bookings and avoid conflicts.
                </p>
              </div>
            </div>

          </div>

        </div>

        {/* RIGHT SECTION */}

        <div className="signup-card">

          <div className="signup-header">
            <h2>Create Account</h2>

            <p>
              Join the Resource Booking System
            </p>
          </div>

          <div className="input-box">
            <input
              type="text"
              placeholder="Full Name"
              value={user.name}
              onChange={(e) =>
                setUser({
                  ...user,
                  name: e.target.value,
                })
              }
            />
          </div>

          <div className="input-box">
            <input
              type="email"
              placeholder="Email Address"
              value={user.email}
              onChange={(e) =>
                setUser({
                  ...user,
                  email: e.target.value,
                })
              }
            />
          </div>

          <div className="input-box">
            <input
              type="password"
              placeholder="Password"
              value={user.password}
              onChange={(e) =>
                setUser({
                  ...user,
                  password: e.target.value,
                })
              }
            />
          </div>

          <button
            className="signup-btn"
            onClick={signup}
          >
            Create Account
          </button>

          <p className="auth-link">
            Already have an account?
            <Link to="/"> Login</Link>
          </p>

        </div>

      </div>

      {showAlert && (
        <div className="custom-alert-overlay">
          <div className="custom-alert">

            <div className="alert-icon">
              {message.includes("Successful")
                ? "🎉"
                : "⚠️"}
            </div>

            <h3>
              {message.includes("Successful")
                ? "Success"
                : "Oops!"}
            </h3>

            <p>{message}</p>

            <button
              onClick={() =>
                setShowAlert(false)
              }
            >
              OK
            </button>

          </div>
        </div>
      )}
    </>
  );
}

export default Signup;