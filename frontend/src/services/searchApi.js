import API from "./api";

export const globalSearch = (q) =>
  API.get("/search", { params: { q } }).then((r) => r.data);
