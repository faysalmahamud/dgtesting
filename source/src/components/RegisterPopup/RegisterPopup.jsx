// src/components/RegisterPopup/RegisterPopup.jsx
import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";
import "./RegisterPopup.css";

const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

export function RegisterPopup({ isOpen = false, onClose, onOpenLogin }) {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: "", email: "", password: "", password_confirmation: "" });
  const [errors, setErrors] = useState({});
  const [serverErrors, setServerErrors] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setForm({ name: "", email: "", password: "", password_confirmation: "" });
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
    if (!form.name) err.name = "Name is required";
    if (!form.email) err.email = "Email is required";
    else if (!validateEmail(form.email)) err.email = "Invalid email";
    if (!form.password) err.password = "Password is required";
    if (form.password !== form.password_confirmation) err.password_confirmation = "Passwords do not match";
    setErrors(err);
    return Object.keys(err).length === 0;
  };

  const onSubmit = async (e) => {
    e && e.preventDefault();
    setServerErrors(null);
    if (!validate()) return;
    setSubmitting(true);

    const res = await register(form);
    setSubmitting(false);

    if (res.ok) {
      onClose && onClose();
      navigate("/");
    } else {
      const raw = res.raw || {};
      if (raw.errors) {
        const mapped = Object.fromEntries(
          Object.entries(raw.errors).map(([k, v]) => [k, Array.isArray(v) ? v[0] : v])
        );
        setServerErrors(mapped);
      } else {
        setServerErrors({ general: res.error || "Registration failed" });
      }
    }
  };

  return (
    <div className="register-overlay" role="dialog" aria-modal="true" onClick={() => onClose && onClose()}>
      <div className="register-popup" onClick={(e) => e.stopPropagation()}>
        <button className="close-btn" onClick={() => onClose && onClose()} aria-label="Close">×</button>
        <h2>Register</h2>

        <form onSubmit={onSubmit} noValidate>
          <input className="input" name="name" placeholder="Name" value={form.name} onChange={handleChange} />
          {(errors.name || (serverErrors && serverErrors.name)) && <div className="error">{errors.name || serverErrors.name}</div>}

          <input className="input" name="email" placeholder="Email" value={form.email} onChange={handleChange} />
          {(errors.email || (serverErrors && serverErrors.email)) && <div className="error">{errors.email || serverErrors.email}</div>}

          <input className="input" name="password" type="password" placeholder="Password" value={form.password} onChange={handleChange} />
          {(errors.password || (serverErrors && serverErrors.password)) && <div className="error">{errors.password || serverErrors.password}</div>}

          <input className="input" name="password_confirmation" type="password" placeholder="Confirm password" value={form.password_confirmation} onChange={handleChange} />
          {(errors.password_confirmation || (serverErrors && serverErrors.password_confirmation)) && <div className="error">{errors.password_confirmation || serverErrors.password_confirmation}</div>}

          {serverErrors && serverErrors.general && <div className="error">{serverErrors.general}</div>}

          <button className="register-btn" type="submit" disabled={submitting}>{submitting ? "Registering…" : "Register"}</button>
        </form>

        <div className="extra-links">
          <button
            type="button"
            className="link-btn"
            onClick={() => {
              onClose && onClose();
              onOpenLogin && onOpenLogin();
            }}
          >
            Already have an account? Login
          </button>
        </div>
      </div>
    </div>
  );
}

export default RegisterPopup;
