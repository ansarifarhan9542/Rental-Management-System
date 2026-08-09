import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { login as apiLogin, register as apiRegister, getMe } from "../services/rentalServise";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem("accessToken"));
  const [loading, setLoading] = useState(true);

  /* ── Restore session on mount ─────────────────── */
  useEffect(() => {
    const stored = localStorage.getItem("accessToken");
    if (!stored) { setLoading(false); return; }
    getMe()
      .then((res) => setUser(res.data?.data || res.data))
      .catch(() => {
        localStorage.removeItem("accessToken");
        localStorage.removeItem("user");
        setToken(null);
      })
      .finally(() => setLoading(false));
  }, []);

  /* ── Login ────────────────────────────────────── */
  const login = useCallback(async (email, password) => {
    const res = await apiLogin({ email, password });
    const payload = res.data?.data || res.data;
    console.log("Payload:", payload);
    const tk = payload.accessToken || payload.token;
    const u = payload.user;
    localStorage.setItem("accessToken", tk);
    localStorage.setItem("user", JSON.stringify(u));
    setToken(tk);
    setUser(u);
    return u;
  }, []);

  /* ── Register ─────────────────────────────────── */
  const register = useCallback(async (data) => {
    const res = await apiRegister(data);
    const payload = res.data?.data || res.data;
    const tk = payload?.accessToken || payload?.token;
    if (tk) {
      localStorage.setItem("accessToken", tk);
      localStorage.setItem("user", JSON.stringify(payload.user));
      setToken(tk);
      setUser(payload.user);
    }
    return payload;
  }, []);

  /* ── Logout ───────────────────────────────────── */
  const logout = useCallback(() => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("user");
    setToken(null);
    setUser(null);
  }, []);

  const isAdmin = user?.role === "admin";
  const isLoggedIn = !!token && !!user;

  return (
    <AuthContext.Provider value={{ user, token, loading, isLoggedIn, isAdmin, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
