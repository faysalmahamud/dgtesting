// src/components/ForgotPasswordPopup/ForgotPasswordPopup.jsx
import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import "./ForgotPasswordPopup.css";

const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

export function ForgotPasswordPopup({ isOpen = false, onClose, onOpenLogin }) {
  const { forgotPassword } = useAuth();
  const [email, setEmail] = useState("");
  const [error, setError] = useState(null);
  const [serverMsg, setServerMsg] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setEmail("");
      setError(null);
      setServerMsg(null);
      setSubmitting(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const onSubmit = async (e) => {
    e && e.preventDefault();
    setError(null);
    setServerMsg(null);
    if (!email) { setError("Email is required"); return; }
    if (!validateEmail(email)) { setError("Invalid email"); return; }
    setSubmitting(true);
    const res = await forgotPassword({ email });
    setSubmitting(false);
    if (res.ok) {
      setServerMsg("If that email is registered, you'll receive a reset link.");
      onClose && onClose();
    } else {
      const raw = res.raw || {};
      if (raw.errors) setServerMsg(raw.errors);
      else setServerMsg(res.error || "Request failed");
    }
  };

  return (
    <div className="forgot-overlay" role="dialog" aria-modal="true" onClick={() => onClose && onClose()}>
      <div className="forgot-popup" onClick={(e) => e.stopPropagation()}>
        <button className="close-btn" onClick={() => onClose && onClose()} aria-label="Close">×</button>
        <h2>Forgot password</h2>

        <form onSubmit={onSubmit} noValidate>
          <input className="input" name="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
          {error && <div className="error">{error}</div>}
          {serverMsg && <div className="error">{typeof serverMsg === "string" ? serverMsg : JSON.stringify(serverMsg)}</div>}
          <button className="forgot-btn" type="submit" disabled={submitting}>{submitting ? "Sending…" : "Send reset link"}</button>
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
            Back to Login
          </button>
        </div>
      </div>
    </div>
  );
}

export default ForgotPasswordPopup;
