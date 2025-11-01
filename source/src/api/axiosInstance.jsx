// src/api/axiosInstance.jsx
import axios from "axios";

const api = axios.create({
  baseURL: process.env.REACT_APP_API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

// Request interceptor: attach X-API-KEY and token from localStorage before each request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  if (process.env.REACT_APP_API_SECRET_KEY) {
    config.headers["X-API-KEY"] = process.env.REACT_APP_API_SECRET_KEY;
  }
  return config;
});

const ApiService = {
  get: (url, params = {}) => api.get(url, { params }),
  post: (url, data = {}) => api.post(url, data),
  put: (url, data = {}) => api.put(url, data),
  delete: (url) => api.delete(url),
  // export underlying axios if needed
  raw: api,
};

export default ApiService;
