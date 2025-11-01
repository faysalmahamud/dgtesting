import ApiService from "./axiosInstance";

/* ----------------- Admin Settings ----------------- */
const AdminSettingsApi = {
  updateCurrencies: () => ApiService.post("/admin/ecommerce/update-currencies-from-exchange-api"),
  getApiSettings: () => ApiService.get("/admin/settings/api"),
  updateApiSettings: (data) => ApiService.put("/admin/settings/api", data),
  deviceTokenStats: () => ApiService.get("/admin/settings/api/device-tokens-stats"),
  removeServiceAccount: (data) => ApiService.post("/admin/settings/api/remove-service-account", data),
  uploadServiceAccount: (data) => ApiService.post("/admin/settings/api/upload-service-account", data),
  sendNotification: (data) => ApiService.post("/admin/settings/api/send-notification", data),
};

/* ----------------- Sanctum Tokens ----------------- */
const SanctumTokenApi = {
  list: () => ApiService.get("/admin/settings/api/sanctum-token"),
  create: (data) => ApiService.post("/admin/settings/api/sanctum-token/create", data),
  destroy: (token) => ApiService.delete(`/admin/settings/api/sanctum-token/${token}`),
};

export { AdminSettingsApi, SanctumTokenApi };
