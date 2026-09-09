import api from "./axiosConfig";

export const getBookings = (patientId) =>
  api.get("/bookings", { params: patientId ? { patientId } : {} });
export const getBooking = (id) => api.get(`/bookings/${id}`);
export const createBooking = (data) => api.post("/bookings", data);
export const updateBooking = (id, data) => api.put(`/bookings/${id}`, data);
export const updateBookingStatus = (id, status) =>
  api.patch(`/bookings/${id}/status`, { status });
export const deleteBooking = (id) => api.delete(`/bookings/${id}`);
