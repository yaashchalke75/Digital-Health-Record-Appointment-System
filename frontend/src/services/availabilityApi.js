import API from "./api";

export const getAvailability = (doctorId) =>
  API.get(`/availability/${doctorId}`).then((r) => r.data);

export const upsertMyAvailability = (weeklySlots) =>
  API.put("/availability", { weeklySlots }).then((r) => r.data);

export const getSlotsForDate = (doctorId, date) =>
  API.get(`/availability/${doctorId}/slots`, { params: { date } }).then(
    (r) => r.data
  );
