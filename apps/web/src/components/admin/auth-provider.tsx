"use client";

import * as React from "react";

import { api, tokenStore, ApiError } from "@/lib/api-client";

export type AdminUser = {
  id: string;
  email: string;
  name: string;
  role: string;
};

type AuthState = {
  user: AdminUser | null;
  status: "loading" | "authenticated" | "unauthenticated";
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
};

const AuthContext = React.createContext<AuthState | null>(null);

export function AdminAuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = React.useState<AdminUser | null>(null);
  const [status, setStatus] = React.useState<AuthState["status"]>("loading");

  React.useEffect(() => {
    let active = true;
    const token = tokenStore.get();
    if (!token) {
      setStatus("unauthenticated");
      return;
    }
    api
      .get<{ user: AdminUser }>("/api/auth/me")
      .then((res) => {
        if (!active) return;
        if (res.user.role !== "ADMIN") {
          tokenStore.clear();
          setStatus("unauthenticated");
          return;
        }
        setUser(res.user);
        setStatus("authenticated");
      })
      .catch(() => {
        if (!active) return;
        tokenStore.clear();
        setStatus("unauthenticated");
      });
    return () => {
      active = false;
    };
  }, []);

  const login = React.useCallback(async (email: string, password: string) => {
    const res = await api.post<{ token: string; user: AdminUser }>(
      "/api/auth/login",
      { email, password }
    );
    if (res.user.role !== "ADMIN") {
      throw new ApiError(403, "This account doesn't have CMS access");
    }
    tokenStore.set(res.token);
    setUser(res.user);
    setStatus("authenticated");
  }, []);

  const logout = React.useCallback(() => {
    tokenStore.clear();
    setUser(null);
    setStatus("unauthenticated");
  }, []);

  return (
    <AuthContext.Provider value={{ user, status, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAdminAuth() {
  const ctx = React.useContext(AuthContext);
  if (!ctx) throw new Error("useAdminAuth must be used within AdminAuthProvider");
  return ctx;
}
