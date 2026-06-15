import API from "../api";

export const getResources = () =>
  API.get("/resources");

export const getRecommendations = (params) =>
  API.get("/resources/recommendations", { params });

export const checkResourceAvailability = (id, params) =>
  API.get(`/resources/${id}/availability`, { params });

export const addResource = (data) =>
  API.post("/resources", data);

export const updateResource = (id, data) =>
  API.put(`/resources/${id}`, data);

export const deleteResource = (id) =>
  API.delete(`/resources/${id}`);
