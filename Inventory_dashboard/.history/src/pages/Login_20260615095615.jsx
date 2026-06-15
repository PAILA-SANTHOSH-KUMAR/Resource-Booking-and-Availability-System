import { useState } from "react";
import API from "../api";
import { useNavigate, Link } from "react-router-dom";

function Login() {

  const navigate = useNavigate();

  const [user, setUser] = useState({
    email: "",
    password: ""
  });

  const [message, setMessage] = useState("");
  const [showAlert, setShowAlert] = useState(false);

  const handleChange = (e) => {
    setUser({
      ...user,
      [e.target.name]: e.target.value
    });
  };

  const login = async () => {

    try {

      const res = await API.post(
        "/auth/login",
        user
      );

    localStorage.setItem("token", res.data.token);

    localStorage.setItem(
      "user",
      JSON.stringify({
        name: res.data.name,
        email: res.data.email,
        role: res.data.role
      })
    );

      setMessage("Login Successful 🎉");
      setShowAlert(true);

      setTimeout(() => {
        navigate("/dashboard");
      }, 1500);

    } catch (err) {

      console.log(err);

      setMessage(
        err.response?.data?.message ||
        err.response?.data ||
        err.message ||
        "Login Failed"
      );

      setShowAlert(true);
    }
  };

return (
  <>
    <div className="login-page">

      <div className="login-card">

        <div className="login-header">
          <h2>Welcome Back</h2>
          <p>Sign in to continue</p>
        </div>

        <div className="input-box">
          <input
            type="email"
            name="email"
            placeholder="Email Address"
            value={user.email}
            onChange={handleChange}
          />
        </div>

        <div className="input-box">
          <input
            type="password"
            name="password"
            placeholder="Password"
            value={user.password}
            onChange={handleChange}
          />
        </div>

        <button
          className="login-btn"
          onClick={login}
        >
          Sign In
        </button>

        <p className="auth-link">
          Don't have an account?
          <Link to="/signup"> Create Account</Link>
        </p>

      </div>

    </div>

    {showAlert && (
      <div className="custom-alert-overlay">

        <div className="custom-alert">

          <div className="alert-icon">
            {message.includes("Successful")
              ? "✅"
              : "⚠️"}
          </div>

          <h3>Notification</h3>

          <p>{message}</p>

          <button
            onClick={() => setShowAlert(false)}
          >
            OK
          </button>

        </div>

      </div>
    )}
  </>
);
}

export default Login;