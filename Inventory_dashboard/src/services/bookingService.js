import API from "../api";

export const getBookings = () =>
  API.get("/bookings");

export const getRecentBookings = () =>
  API.get("/bookings/recent");

export const checkAvailability = (params) =>
  API.get("/bookings/availability", { params });

export const addBooking = (data) =>
  API.post("/bookings", data);

export const deleteBooking = (id) =>
  API.delete(`/bookings/${id}`);
