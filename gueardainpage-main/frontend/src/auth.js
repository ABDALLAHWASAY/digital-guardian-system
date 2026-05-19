import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import axios from "axios";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
axios.defaults.withCredentials = true;

const AuthCtx = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(undefined); // undefined=loading, null=guest, obj=auth

  const checkAuth = useCallback(async () => {
    if (window.location.hash?.includes("session_id=")) { return; }
    try {
      const t = localStorage.getItem("dg_token");
      const headers = t ? { Authorization: `Bearer ${t}` } : {};
      const r = await axios.get(`${API}/auth/me`, { headers });
      setUser(r.data);
    } catch { setUser(null); }
  }, []);

  useEffect(() => { checkAuth(); }, [checkAuth]);

  const login = async (email, password) => {
    const r = await axios.post(`${API}/auth/login`, { email, password });
    if (r.data.token) localStorage.setItem("dg_token", r.data.token);
    setUser(r.data);
    return r.data;
  };

  const loginGoogle = async (session_id) => {
    const r = await axios.post(`${API}/auth/google`, { session_id });
    if (r.data.token) localStorage.setItem("dg_token", r.data.token);
    setUser(r.data);
    return r.data;
  };

  const logout = async () => {
    try { await axios.post(`${API}/auth/logout`); } catch {}
    localStorage.removeItem("dg_token");
    setUser(null);
  };

  return (
    <AuthCtx.Provider value={{ user, login, loginGoogle, logout, checkAuth }}>
      {children}
    </AuthCtx.Provider>
  );
}

export const useAuth = () => useContext(AuthCtx);

// Axios interceptor to attach token
axios.interceptors.request.use((config) => {
  const t = localStorage.getItem("dg_token");
  if (t && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${t}`;
  }
  return config;
});
