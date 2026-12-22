import { api } from "./api";
export const login = async (data) => (await api.post("/auth/login", data)).data;
export const register = async (data) =>
  (await api.post("/users/add", data)).data;
export const profile = async () => (await api.get("/users/profile")).data.data;
export const updateProfile = async (data) =>
  (await api.put("/users/profile", data)).data.data;
export const logout = () => api.delete("/auth/logout");
export const listUsers = async () => (await api.get("/users/list")).data;
