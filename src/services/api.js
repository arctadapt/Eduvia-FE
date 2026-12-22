import axios from "axios";
import { API_URL } from "../config/config";
export const api = axios.create({ baseURL: API_URL, timeout: 15000 });
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = "Bearer " + token;
  return config;
});
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && localStorage.getItem("token")) {
      localStorage.removeItem("token");
      localStorage.removeItem("eduvia-user");
      window.dispatchEvent(new Event("eduvia:expired"));
    }
    return Promise.reject(error);
  },
);
export const errorMessage = (
  error,
  fallback = "Terjadi kesalahan. Silakan coba lagi.",
) => error.response?.data?.message || error.response?.data?.error || fallback;
