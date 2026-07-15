import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import * as authService from "../services/authService.js";

const AuthContext = createContext(null);

const STORAGE_KEY = "boighor_auth";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [bootstrapping, setBootstrapping] = useState(true);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed?.token && parsed?.user) {
          setToken(parsed.token);
          setUser(parsed.user);
        }
      }
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    }
    setBootstrapping(false);
  }, []);

  const persistSession = useCallback((nextToken, nextUser) => {
    setToken(nextToken);
    setUser(nextUser);
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ token: nextToken, user: nextUser }));
  }, []);

  const login = useCallback(
    async (email, password) => {
      const data = await authService.loginUser(email, password);
      persistSession(data.token, data.user);
      return data;
    },
    [persistSession]
  );

  const register = useCallback(
    async (payload) => {
      const data = await authService.registerUser(payload);
      persistSession(data.token, data.user);
      return data;
    },
    [persistSession]
  );

  /** Reload user from API so role/admin changes apply without re-login */
  const refreshUser = useCallback(async () => {
    if (!token) return null;
    try {
      const data = await authService.getUserProfile(token);
      if (data?.user) {
        setUser(data.user);
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ token, user: data.user }));
        return data.user;
      }
    } catch (err) {
      if (import.meta.env.DEV) {
        console.warn("[Auth] refreshUser failed:", err.message);
      }
    }
    return null;
  }, [token]);

  const logout = useCallback(async () => {
    const current = token;
    setToken(null);
    setUser(null);
    localStorage.removeItem(STORAGE_KEY);
    if (current) {
      try {
        await authService.logoutUser(current);
      } catch {
        /* token may already be invalid; session is cleared locally */
      }
    }
  }, [token]);

  const value = useMemo(
    () => ({
      user,
      token,
      bootstrapping,
      isAuthenticated: Boolean(token),
      isAdmin: user?.role === "admin",
      login,
      register,
      logout,
      refreshUser,
    }),
    [user, token, bootstrapping, login, register, logout, refreshUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}
