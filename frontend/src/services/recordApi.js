import API from "./api";

export const listRecords = (patientId) =>
  API.get(`/records/${patientId}`).then((r) => r.data);

export const uploadRecord = (formData) =>
  API.post("/records", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  }).then((r) => r.data);

export const deleteRecord = (id) =>
  API.delete(`/records/${id}`).then((r) => r.data);
