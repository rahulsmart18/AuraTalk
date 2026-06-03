"use client";

import * as React from "react";
import { apiRequest } from "@/lib/api-client";
import type { Plan, Subscription } from "@/types/chat";

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string | null;
  plan: Plan;
  subscription?: Subscription;
};

type AuthStatus = "loading" | "authenticated" | "unauthenticated";

type AuthContextValue = {
  user: AuthUser | null;
  status: AuthStatus;
  refresh: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = React.createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = React.useState<AuthUser | null>(null);
  const [status, setStatus] = React.useState<AuthStatus>("loading");

  const refresh = React.useCallback(async () => {
    try {
      const data = await apiRequest<{ user: AuthUser }>("/api/auth/me");
      setUser(data.user);
      setStatus("authenticated");
    } catch {
      setUser(null);
      setStatus("unauthenticated");
    }
  }, []);

  React.useEffect(() => {
    void refresh();
  }, [refresh]);

  const login = React.useCallback(
    async (email: string, password: string) => {
      await apiRequest("/api/auth/login", {
        method: "POST",
        body: { email, password },
      });
      // Pull the full profile (plan, subscription) from /me.
      await refresh();
    },
    [refresh],
  );

  const register = React.useCallback(
    async (name: string, email: string, password: string) => {
      await apiRequest("/api/auth/register", {
        method: "POST",
        body: { name, email, password },
      });
      await refresh();
    },
    [refresh],
  );

  const logout = React.useCallback(async () => {
    try {
      await apiRequest("/api/auth/logout", { method: "POST" });
    } finally {
      setUser(null);
      setStatus("unauthenticated");
    }
  }, []);

  const value = React.useMemo(
    () => ({ user, status, refresh, login, register, logout }),
    [user, status, refresh, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = React.useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
