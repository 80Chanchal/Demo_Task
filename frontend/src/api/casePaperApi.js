import api from "./axiosConfig";

export const getCasePapers = (patientId) =>
  api.get("/case-papers", { params: patientId ? { patientId } : {} });
export const getCasePaper = (id) => api.get(`/case-papers/${id}`);
export const createCasePaper = (data) => api.post("/case-papers", data);
export const updateCasePaper = (id, data) => api.put(`/case-papers/${id}`, data);
export const deleteCasePaper = (id) => api.delete(`/case-papers/${id}`);
