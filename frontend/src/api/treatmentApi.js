import api from "./axiosConfig";

export const getTreatments = (activeOnly = false) =>
  api.get("/treatments", { params: { activeOnly } });
export const createTreatment = (data) => api.post("/treatments", data);
export const updateTreatment = (id, data) => api.put(`/treatments/${id}`, data);
export const deleteTreatment = (id) => api.delete(`/treatments/${id}`);
