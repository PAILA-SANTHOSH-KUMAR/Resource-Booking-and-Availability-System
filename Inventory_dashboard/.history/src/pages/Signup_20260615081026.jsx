import { useState } from "react";
import API from "../api";
import { Link, useNavigate } from "react-router-dom";

function Signup() {

  const navigate = useNavigate();

  const [user, setUser] = useState({
    name: "",
    email: "",
    password: ""
  });

  const [message, setMessage] = useState("");
  const [showAlert, setShowAlert] = useState(false);

  const signup = async () => {

    try {

      await API.post(
        "/auth/signup",
        user
      );

      setMessage("Registration Successful 🎉");
      setShowAlert(true);

      setTimeout(() => {
        navigate("/");
      }, 1500);

    } catch (err) {

      console.log(err);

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
  <div className="signup-page">

    <div className="signup-card">

      <div className="signup-header">
        <h2>Create Account</h2>
        <p>Join us and start your journey today</p>
      </div>

      <div className="input-group">
        <input
          type="text"
          placeholder="Full Name"
          value={user.name}
          onChange={(e) =>
            setUser({
              ...user,
              name: e.target.value
            })
          }
        />
      </div>

      <div className="input-group">
        <input
          type="email"
          placeholder="Email Address"
          value={user.email}
          onChange={(e) =>
            setUser({
              ...user,
              email: e.target.value
            })
          }
        />
      </div>

      <div className="input-group">
        <input
          type="password"
          placeholder="Password"
          value={user.password}
          onChange={(e) =>
            setUser({
              ...user,
              password: e.target.value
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

  </div>
);
}

export default Signup;