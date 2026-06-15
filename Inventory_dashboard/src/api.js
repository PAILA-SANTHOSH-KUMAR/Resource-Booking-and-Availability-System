import axios from "axios";

// All frontend traffic now goes through the FastAPI API Gateway,
// which authenticates/authorizes requests and forwards them to the
// Spring Boot backend.
const API = axios.create({
  baseURL: "http://localhost:8000/api"
});

// Attach the JWT (if present) to every outgoing request.
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// If the gateway/backend says the token is invalid or expired,
// clear it and send the user back to the login page.
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");

      if (window.location.pathname !== "/") {
        window.location.href = "/";
      }
    }

    return Promise.reject(error);
  }
);

export default API;
