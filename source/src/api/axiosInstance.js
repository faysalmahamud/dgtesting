import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "",
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
    "X-API-KEY": import.meta.env.VITE_API_SECRET_KEY || "",
  },
});

api.interceptors.request.use((config) => {
  try {
    const token = localStorage.getItem("token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
  } catch (e) {
    console.warn("Token access error:", e);
  }
  return config;
});

export default api;
