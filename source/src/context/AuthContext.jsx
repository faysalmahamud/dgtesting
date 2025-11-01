// src/context/AuthContext.jsx
import React, { createContext, useContext, useEffect, useState } from "react";
import { AuthAPI } from "../api/apiService"; // ensure path is correct
import api from "../api/axiosInstance";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem("token") || null);
  const [loading, setLoading] = useState(false);

  // Keep axios Authorization header in sync with token
  useEffect(() => {
    if (token) {
      api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
    } else {
      delete api.defaults.headers.common["Authorization"];
    }
  }, [token]);

  // load profile if token exists
  useEffect(() => {
    let mounted = true;
    async function fetchProfile() {
      if (!token) return;
      try {
        const res = await AuthAPI.me();
        const body = res?.data;
        // API returns { error: false, data: {...} } on success
        if (body && body.error === false && body.data) {
          if (mounted) setUser(body.data);
        } else {
          // invalid token or unauthenticated -> clear
          if (mounted) {
            setUser(null);
            setToken(null);
            localStorage.removeItem("token");
            delete api.defaults.headers.common["Authorization"];
          }
        }
      } catch (err) {
        if (mounted) {
          setUser(null);
          setToken(null);
          localStorage.removeItem("token");
          delete api.defaults.headers.common["Authorization"];
        }
      }
    }
    fetchProfile();
    return () => {
      mounted = false;
    };
  }, [token]);

  // LOGIN
  const login = async (credentials) => {
    setLoading(true);
    try {
      const res = await AuthAPI.login(credentials);
      const body = res?.data;

      // If API uses { error: false, data: { token: "..." } }
      if (body && body.error === false) {
        const data = body.data || {};
        const foundToken =
          data.token || data.access_token || body.token || body.access_token || null;

        if (!foundToken) {
          return { ok: false, error: "No token returned from server", raw: body };
        }

        // persist and set header
        localStorage.setItem("token", foundToken);
        setToken(foundToken);
        api.defaults.headers.common["Authorization"] = `Bearer ${foundToken}`;

        // fetch user profile
        try {
          const meRes = await AuthAPI.me();
          const meBody = meRes?.data;
          const meData = meBody && meBody.error === false ? meBody.data : meBody;
          setUser(meData || null);
        } catch (e) {
          // ignore
        }

        // Refresh the page so header / other parts rehydrate cleanly
        // (makes the UI reflect logged-in state, as requested)
        window.location.reload();

        return { ok: true, data };
      }

      // API responded with error (but HTTP 200)
      const message = (body && (body.message || (body.data && body.data.message))) || "Login failed";
      return { ok: false, error: message, raw: body };
    } catch (err) {
      // network or non-200: parse server payload if available
      const resp = err?.response?.data;
      if (resp) {
        const message = resp.message || (resp.data && resp.data.message) || "Login failed";
        return { ok: false, error: message, raw: resp };
      }
      return { ok: false, error: err?.message || "Login failed", raw: err };
    } finally {
      setLoading(false);
    }
  };

  // REGISTER
  const register = async (payload) => {
    setLoading(true);
    try {
      const res = await AuthAPI.register(payload);
      return { ok: true, data: res.data };
    } catch (err) {
      const resp = err?.response?.data;
      return { ok: false, error: resp?.message || err?.message || "Registration failed", raw: resp || err };
    } finally {
      setLoading(false);
    }
  };

  // FORGOT PASSWORD
  const forgotPassword = async (payload) => {
    setLoading(true);
    try {
      const res = await AuthAPI.forgotPassword(payload);
      return { ok: true, data: res.data };
    } catch (err) {
      const resp = err?.response?.data;
      return { ok: false, error: resp?.message || err?.message || "Request failed", raw: resp || err };
    } finally {
      setLoading(false);
    }
  };

  // LOGOUT
  const logout = async () => {
    try {
      await AuthAPI.logout();
    } catch (_) {
      // ignore network errors
    }
    localStorage.removeItem("token");
    setToken(null);
    setUser(null);
    delete api.defaults.headers.common["Authorization"];
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, forgotPassword, logout, setUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
