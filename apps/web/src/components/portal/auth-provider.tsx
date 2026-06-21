"use client";

import * as React from "react";

import { api, tokenStore } from "@/lib/api-client";

export type PortalRole =
  | "STUDENT"
  | "FACULTY"
  | "HOD"
  | "PLACEMENT_OFFICER"
  | "ADMIN";

export type PortalUser = {
  id: string;
  email: string;
  name: string;
  role: PortalRole;
};

type AuthState = {
  user: PortalUser | null;
  status: "loading" | "authenticated" | "unauthenticated";
  login: (email: string, password: string) => Promise<PortalUser>;
  logout: () => void;
};

const AuthContext = React.createContext<AuthState | null>(null);

/**
 * Auth context for the student/faculty portal (`/zone`). Unlike the admin
 * provider, it accepts any authenticated role - the portal renders
 * role-specific views rather than gating access by a single role. Reuses the
 * shared JWT token store so a session is consistent across the app.
 */
export function PortalAuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = React.useState<PortalUser | null>(null);
  const [status, setStatus] = React.useState<AuthState["status"]>("loading");

  React.useEffect(() => {
    let active = true;
    const token = tokenStore.get();
    if (!token) {
      setStatus("unauthenticated");
      return;
    }
    api
      .get<{ user: PortalUser }>("/api/auth/me")
      .then((res) => {
        if (!active) return;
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
    const res = await api.post<{ token: string; user: PortalUser }>(
      "/api/auth/login",
      { email, password }
    );
    tokenStore.set(res.token);
    setUser(res.user);
    setStatus("authenticated");
    return res.user;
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

export function usePortalAuth() {
  const ctx = React.useContext(AuthContext);
  if (!ctx) throw new Error("usePortalAuth must be used within PortalAuthProvider");
  return ctx;
}

/** Human-friendly label for a role. */
export const roleLabel: Record<PortalRole, string> = {
  STUDENT: "Student",
  FACULTY: "Faculty",
  HOD: "Head of Department",
  PLACEMENT_OFFICER: "Placement Officer",
  ADMIN: "Administrator",
};
