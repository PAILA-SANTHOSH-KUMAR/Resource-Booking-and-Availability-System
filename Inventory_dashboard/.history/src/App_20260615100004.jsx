import UserProfile from "./pages/UserProfile";
import ProtectedRoute from "./components/ProtectedRoute";
import "./styles/style.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Dashboard from "./pages/Dashboard";
import Resources from "./pages/Resources";
import AddBooking from "./pages/AddBooking";
import BookingHistory from "./pages/BookingHistory";
import AdminDashboard from "./pages/AdminDashboard";
import ManageResources from "./pages/ManageResources";

function App() {
  return (
    <BrowserRouter>
      <Routes>

        <Route path="/" element={<Login />} />

        <Route path="/signup" element={<Signup />} />

        <Route path="/dashboard" element={<Dashboard />} />

        <Route path="/resources" element={<Resources />} />

        <Route path="/addbooking" element={<AddBooking />} />

        <Route path="/history" element={<BookingHistory />} />

        <Route path="/admin" element={<AdminDashboard />} />

        <Route
          path="/manage-resources"
          element={
            <ProtectedRoute adminOnly>
              <ManageResources />
            </ProtectedRoute>
          }
       />
       <Route
  path="/profile"
  element={<UserProfile />}
/>

      </Routes>
    </BrowserRouter>
  );
}

export default App;
