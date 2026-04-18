import API from "./api";

export const listMyPrescriptions = () =>
  API.get("/prescriptions").then((r) => r.data);

export const listPatientPrescriptions = (patientId) =>
  API.get(`/prescriptions/${patientId}`).then((r) => r.data);

export const createPrescription = (payload) =>
  API.post("/prescriptions", payload).then((r) => r.data);

export const deletePrescription = (id) =>
  API.delete(`/prescriptions/${id}`).then((r) => r.data);
