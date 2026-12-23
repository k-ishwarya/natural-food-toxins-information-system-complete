import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import api, { apiErrorMessage } from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("foodtox_token");
    if (!token) {
      setLoading(false);
      return;
    }
    api
      .get("/auth/me")
      .then((res) => setUser(res.data))
      .catch(() => localStorage.removeItem("foodtox_token"))
      .finally(() => setLoading(false));
  }, []);

  const applySession = (data) => {
    localStorage.setItem("foodtox_token", data.access_token);
    setUser(data.user);
  };

  const login = useCallback(async (email, password) => {
    try {
      const res = await api.post("/auth/login", { email, password });
      applySession(res.data);
      return { ok: true };
    } catch (err) {
      return { ok: false, error: apiErrorMessage(err, "Login failed. Check your credentials.") };
    }
  }, []);

  const register = useCallback(async (name, email, password) => {
    try {
      const res = await api.post("/auth/register", { name, email, password });
      applySession(res.data);
      return { ok: true };
    } catch (err) {
      return { ok: false, error: apiErrorMessage(err, "Registration failed.") };
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("foodtox_token");
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
