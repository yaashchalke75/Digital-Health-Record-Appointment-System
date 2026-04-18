import API from "./api";

export const listUsers = (params) =>
  API.get("/users", { params }).then((r) => r.data);

export const listDoctors = (params) =>
  API.get("/users/doctors", { params }).then((r) => r.data);

export const getUser = (id) => API.get(`/users/${id}`).then((r) => r.data);

export const updateProfile = (payload) =>
  API.put("/users/profile", payload).then((r) => r.data);

export const deleteUser = (id) =>
  API.delete(`/users/${id}`).then((r) => r.data);

// Admin-only
export const createUserByAdmin = (payload) =>
  API.post("/users", payload).then((r) => r.data);

export const uploadAvatar = (file) => {
  const fd = new FormData();
  fd.append("avatar", file);
  return API.post("/users/avatar", fd, {
    headers: { "Content-Type": "multipart/form-data" },
  }).then((r) => r.data);
};

export const removeAvatar = () =>
  API.delete("/users/avatar").then((r) => r.data);
