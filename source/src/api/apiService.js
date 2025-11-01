// src/api/apiService.js
import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://dgtech.fmt:6082";
const API_SECRET_KEY = import.meta.env.VITE_API_SECRET_KEY || import.meta.env.VITE_API_KEY || "";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
    ...(API_SECRET_KEY ? { "X-API-KEY": API_SECRET_KEY } : {}),
  },
});

api.interceptors.request.use((config) => {
  try {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }
  } catch (e) {}
  return config;
});

// =========================
// AUTH & USER
// =========================
export const AuthAPI = {
  login: (data) => api.post("/api/v1/login", data),
  logout: () => api.post("/api/v1/logout"),
  register: (data) => api.post("/api/v1/register", data),
  forgotPassword: (data) => api.post("/api/v1/password/forgot", data),
  resendVerifyEmail: () => api.post("/api/v1/resend-verify-account-email"),
  me: () => api.get("/api/v1/me"),
  updateAvatar: (data) => api.post("/api/v1/update/avatar", data),
  updatePassword: (data) => api.put("/api/v1/update/password", data),
};

// =========================
// ECOMMERCE
// =========================
export const EcommerceAPI = {
  // ----------------------------
  // 🏠 User Addresses
  // ----------------------------
  userAddresses: () => api.get("/api/v1/ecommerce/addresses"),
  createAddress: (data) => api.post("/api/v1/ecommerce/addresses", data),
  updateAddress: (id, data) =>
    api.put(`/api/v1/ecommerce/addresses/${id}`, data),
  deleteAddress: (id) => api.delete(`/api/v1/ecommerce/addresses/${id}`),

  // ----------------------------
  // 👤 Profile + Password
  // ----------------------------
  userProfile: () => api.get("/api/v1/me"),
  updateProfile: (data) => api.put("/api/v1/me", data),
  updatePassword: (data) => api.post("/api/v1/update/password", data),

  // ----------------------------
  // 🏷️ Brands / Products / Categories
  // ----------------------------
  productBrands: () => api.get("/api/v1/ecommerce/brands"),

  products: (page = 1, params = {}) =>
    api.get(`/api/v1/ecommerce/products?page=${page}`, {
      params: { per_page: 12, ...params },
    }),

  productCategories: () => api.get("/api/v1/ecommerce/product-categories"),
  productCategoryBySlug: (slug) =>
    api.get(`/api/v1/ecommerce/product-categories/${slug}`),

  categoryProducts: (id, page = 1, params = {}) =>
    api.get(`/api/v1/ecommerce/product-categories/${id}/products`, {
      params: { page, per_page: 12, ...params },
    }),

  productVariationsById: (id) =>
    api.get(`/api/v1/ecommerce/product-variation/${id}`),
  productBySlug: (slug) => api.get(`/api/v1/ecommerce/products/${slug}`),
  productRelated: (slug) =>
    api.get(`/api/v1/ecommerce/products/${slug}/related`),
  productCrossSale: (slug) =>
    api.get(`/api/v1/ecommerce/products/${slug}/cross-sale`),
  productReviews: (slug) =>
    api.get(`/api/v1/ecommerce/products/${slug}/reviews`),
  addReview: (data) => api.post("/api/v1/ecommerce/reviews", data),
  productVariations: (params = {}) =>
    api.get("/api/v1/ecommerce/product-variation", { params }),

  // ----------------------------
  // 🛒 Cart
  // ----------------------------
  addToCart: (data) => api.post("/api/v1/ecommerce/cart", data),
  addToExistingCart: (cartId, data) =>
    api.post(`/api/v1/ecommerce/cart/${cartId}`, data),
  updateCart: (cartId, data) => api.put(`/api/v1/ecommerce/cart/${cartId}`, data),
  removeFromCart: (cartId, data) =>
    api.delete(`/api/v1/ecommerce/cart/${cartId}`, { data }),
  getCart: (cartId) => api.get(`/api/v1/ecommerce/cart/${cartId}`),
  refreshCart: (data) => api.post("/api/v1/ecommerce/cart/refresh", data),
  clearCart: () => api.post("/api/v1/clear-cart"),

  // ----------------------------
  // 🧾 Checkout
  // ----------------------------
  getCheckout: (cartId) => api.get(`/api/v1/ecommerce/checkout/${cartId}`),
  updateCheckout: (data) => api.post("/api/v1/ecommerce/checkout", data),
  processCheckout: (token, data) =>
    api.post(`/api/v1/ecommerce/checkout/${token}/process`, data),

  // ✅ Payment redirect handler (for PayPal / Klarna)
  paymentRedirect: (data) =>
    api.post("/api/v1/ecommerce/payment/redirect", data),

  // ----------------------------
  // 🚚 Shipping & Payment
  // ----------------------------
  shippingMethods: (params) =>
    api.get("/api/v1/ecommerce/shipping-methods", { params }),

  paymentGateways: () =>
    api.get("/api/v1/ecommerce/payment-methods"),

  // ----------------------------
  // 💰 Coupons
  // ----------------------------
  coupons: (params = {}) => api.get("/api/v1/ecommerce/coupons", { params }),
  applyCoupon: (data) =>
    api.post("/api/v1/ecommerce/coupon/apply", data, {
      headers: { "Content-Type": "application/json" },
    }),
  removeCoupon: (data) =>
    api.post("/api/v1/ecommerce/coupon/remove", data, {
      headers: { "Content-Type": "application/json" },
    }),

  // ----------------------------
  // 💱 Currency
  // ----------------------------
  currencies: () => api.get("/api/v1/ecommerce/currencies"),
  currentCurrency: () => api.get("/api/v1/ecommerce/currencies/current"),

  // ----------------------------
  // 💖 Wishlist
  // ----------------------------
  cwishlist: (wishlistId) =>
    api.get(`/api/v1/ecommerce/wishlist/${wishlistId}`),

  caddWishlist: (productId, wishlistId = null) => {
    const endpoint = wishlistId
      ? `/api/v1/ecommerce/wishlist/${wishlistId}`
      : `/api/v1/ecommerce/wishlist`;
    return api.post(endpoint, { product_id: productId });
  },

  cremoveWishlist: (wishlistId, productId) =>
    api.delete(`/api/v1/ecommerce/wishlist/${wishlistId}`, {
      data: { product_id: productId },
    }),

  // ----------------------------
  // 📦 Orders
  // ----------------------------
  orders: () => api.get("/api/v1/ecommerce/orders"),
  orderDetails: (id) => api.get(`/api/v1/ecommerce/orders/${id}`),
  cancelOrder: (id) => api.post(`/api/v1/ecommerce/orders/${id}/cancel`),
  confirmDelivery: (id) =>
    api.post(`/api/v1/ecommerce/orders/${id}/confirm-delivery`),
  orderReturns: () => api.get("/api/v1/ecommerce/order-returns"),

  // ----------------------------
  // 🧮 Taxes & Calculation
  // ----------------------------
  calculateTaxes: (data) =>
    api.post("/api/v1/ecommerce/checkout/taxes/calculate", data),
};

// =========================
// CONTENT / ANNOUNCEMENTS
// =========================
export const ContentAPI = {
  categories: () => api.get("/api/v1/categories"),
  categoryBySlug: (slug) => api.get(`/api/v1/categories/${slug}`),
  posts: (params = {}) => api.get("/api/v1/posts", { params }),
  postBySlug: (slug) => api.get(`/api/v1/posts/${slug}`),
  pages: () => api.get("/api/v1/pages"),
  pageById: (slug) => api.get(`/api/v1/pages/${slug}`),
  tags: () => api.get("/api/v1/tags"),

  // Pages
  getPageBySlug: (slug) => api.get(`/api/v1/pages/${slug}`),
  getPageByIdOrSlug: (identifier) => api.get(`/api/v1/pages/id-or-slug/${identifier}`),

  // Teams
  getTeams: () => api.get("/api/v1/teams"),
  getTeamByIdOrSlug: (identifier) => api.get(`/api/v1/teams/${identifier}`),

  // Testimonials
  getTestimonials: () => api.get("/api/v1/testimonials"),
  getTestimonialByIdOrSlug: (identifier) => api.get(`/api/v1/testimonials/${identifier}`),

  // FAQs
  getFaqs: () => api.get("/api/v1/faqs"),
  getFaqByIdOrSlug: (identifier) => api.get(`/api/v1/faqs/${identifier}`),
  

  simpleSliders: (keys = []) =>
    api.get(`/api/v1/simple-sliders`, {
      params: { keys: Array.isArray(keys) ? keys : [keys] },
    }),

  menus: () => api.get("/api/v1/menus"),
  menuBySlug: (slug) => api.get(`/api/v1/menus/${slug}`),
  menuItems: () => api.get("/api/v1/menu-items"),

  announcements: () => api.get("/api/v1/announcements"),
  announcementById: (id) => api.get(`/api/v1/announcements/${id}`),
};

const tryPaths = async (paths) => {
  let lastErr = null;
  for (const p of paths) {
    try {
      return await api.get(p);
    } catch (err) {
      lastErr = err;
      if (!err?.response || err.response.status !== 404) break;
    }
  }
  throw lastErr;
};

export const LanguageAPI = {
  all: () => tryPaths(["/api/v1/languages", "/v1/languages", "/api/v1/languages/list"]),
  current: () => tryPaths(["/api/v1/languages/current", "/v1/languages/current"]),
};

export const SettingsAPI = {
  siteInfo: () => api.get("/api/v1/site-info"),
  settings: () => api.get("/api/v1/settings"),
  emailCheck: (data) => api.post("/api/v1/email/check", data),

  // Contact API
  postContact: (data) => api.post("/api/v1/contact", data),

  // Setting API
  getMailSettings: () => api.get("/api/v1/mail-settings"),

  // Newsletter
  subscribeNewsletter: (data) => api.post("/api/v1/newsletter/subscribe", data),




};

export const NotificationAPI = {
  all: () => api.get("/api/v1/notifications"),
  markAllRead: () => api.post("/api/v1/notifications/mark-all-read"),
  stats: () => api.get("/api/v1/notifications/stats"),
  markRead: (id) => api.post(`/api/v1/notifications/${id}/read`),
  clicked: (id) => api.post(`/api/v1/notifications/${id}/clicked`),
};

// =========================
// APP SERVICE (New APIs)
// =========================
export const AppService = {

};

export { api };
export default api;
