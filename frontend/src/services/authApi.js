import API from "./api";

export const registerApi = (payload) =>
  API.post("/auth/register", payload).then((r) => r.data);

export const loginApi = (payload) =>
  API.post("/auth/login", payload).then((r) => r.data);

export const meApi = () => API.get("/auth/me").then((r) => r.data);
