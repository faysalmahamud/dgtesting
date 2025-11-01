// src/components/LoginPopup/LoginPopup.jsx
import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { useNavigate, Link } from "react-router-dom";
import "./LoginPopup.css";

const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

export function LoginPopup({ isOpen = false, onClose, onOpenRegister, onOpenForgot }) {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [serverErrors, setServerErrors] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // reset state when opened/closed
  useEffect(() => {
    if (!isOpen) {
      setForm({ email: "", password: "" });
      setErrors({});
      setServerErrors(null);
      setSubmitting(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    setForm((s) => ({ ...s, [e.target.name]: e.target.value }));
  };

  const validate = () => {
    const err = {};
    if (!form.email) err.email = "Email is required";
    else if (!validateEmail(form.email)) err.email = "Invalid email";
    if (!form.password) err.password = "Password is required";
    setErrors(err);
    return Object.keys(err).length === 0;
  };

  const onSubmit = async (e) => {
    e && e.preventDefault();
    setServerErrors(null);
    if (!validate()) return;
    setSubmitting(true);

    const res = await login(form);
    setSubmitting(false);

    if (res.ok) {
      onClose && onClose();
      navigate("/");
    } else {
      const raw = res.raw || {};
      if (raw.errors) {
        // map Laravel style errors (field -> [msg])
        const mapped = Object.fromEntries(
          Object.entries(raw.errors).map(([k, v]) => [k, Array.isArray(v) ? v[0] : v])
        );
        setServerErrors(mapped);
      } else {
        setServerErrors({ general: res.error || "Login failed" });
      }
    }
  };

  return (
    <div
      className="login-overlay"
      role="dialog"
      aria-modal="true"
      onClick={() => onClose && onClose()}
    >
      <div className="login-popup" onClick={(e) => e.stopPropagation()}>
        <button className="close-btn" onClick={() => onClose && onClose()} aria-label="Close">×</button>
        <h2>Login</h2>

        <form onSubmit={onSubmit} noValidate>
          <input
            className="input"
            name="email"
            placeholder="Email"
            value={form.email}
            onChange={handleChange}
          />
          {(errors.email || (serverErrors && serverErrors.email)) && (
            <div className="error">{errors.email || serverErrors.email}</div>
          )}

          <input
            className="input"
            name="password"
            type="password"
            placeholder="Password"
            value={form.password}
            onChange={handleChange}
          />
          {(errors.password || (serverErrors && serverErrors.password)) && (
            <div className="error">{errors.password || serverErrors.password}</div>
          )}

          {serverErrors && serverErrors.general && (
            <div className="error">{serverErrors.general}</div>
          )}

          <button className="login-btn" type="submit" disabled={submitting}>
            {submitting ? "Logging in…" : "Login"}
          </button>
        </form>

        <div className="extra-links">
          <button
            type="button"
            className="link-btn"
            onClick={() => {
              onClose && onClose();
              onOpenForgot && onOpenForgot();
            }}
          >
            Forgot password?
          </button>

          <button
            type="button"
            className="link-btn"
            onClick={() => {
              onClose && onClose();
              onOpenRegister && onOpenRegister();
            }}
          >
            Register
          </button>
        </div>
      </div>
    </div>
  );
}

export default LoginPopup;
