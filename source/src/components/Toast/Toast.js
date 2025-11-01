// src/components/Toast/Toast.js
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

// 🔹 Toast helper functions for reuse across the app
export const showToast = {
  success: (msg) => toast.success(msg || "Success!"),
  error: (msg) => toast.error(msg || "Something went wrong!"),
  info: (msg) => toast.info(msg || "Info message"),
  warning: (msg) => toast.warning(msg || "Warning!"),
};

// 🔹 Toast container (only render once, at the root level)
export const Toast = () => (
  <ToastContainer
    position="top-right"
    autoClose={3000}
    hideProgressBar={false}
    newestOnTop={true}
    closeOnClick
    pauseOnHover
    theme="light"
  />
);
