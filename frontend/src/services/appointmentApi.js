import API from "./api";

export const listAppointments = (params) =>
  API.get("/appointments", { params }).then((r) => r.data);

export const getAppointment = (id) =>
  API.get(`/appointments/${id}`).then((r) => r.data);

export const createAppointment = (payload) =>
  API.post("/appointments", payload).then((r) => r.data);

export const updateAppointmentStatus = (id, payload) =>
  API.put(`/appointments/${id}`, payload).then((r) => r.data);

export const deleteAppointment = (id) =>
  API.delete(`/appointments/${id}`).then((r) => r.data);
