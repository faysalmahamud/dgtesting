// src/api/authApi.jsx
import ApiService from "./axiosInstance";

/**
 * Auth endpoints from your Postman collection:
 * POST /api/v1/register
 * POST /api/v1/login
 * POST /api/v1/password/forgot
 * GET  /api/v1/me
 *
 * (Reference: your collection). :contentReference[oaicite:1]{index=1}
 */
const AuthApi = {
  register: (payload) => ApiService.post("/api/v1/register", payload),
  login: (payload) => ApiService.post("/api/v1/login", payload),
  forgotPassword: (payload) => ApiService.post("/api/v1/password/forgot", payload),
  me: () => ApiService.get("/api/v1/me"),
  checkEmail: (payload) => ApiService.post("/api/v1/email/check", payload),
};

export default AuthApi;
