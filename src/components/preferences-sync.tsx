"use client";

import { useEffect, useRef, useState } from "react";
import { useTheme } from "next-themes";
import {
  loadClientPreferences,
  saveAutoLoginPrefs,
  saveClientPreferences,
} from "@/lib/client-preferences";
import { useAuth } from "@/components/auth-provider";

/** Syncs theme + 7-day local prefs when authenticated. */
export function PreferencesSync() {
  const { theme, setTheme } = useTheme();
  const { status } = useAuth();
  const [mounted, setMounted] = useState(false);
  const restoredTheme = useRef(false);
  const lastPersistedTheme = useRef<string | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (status === "authenticated") {
      saveAutoLoginPrefs(true);
    }
  }, [status]);

  // Restore saved theme once after next-themes is mounted (avoid undefined theme loop).
  useEffect(() => {
    if (!mounted || restoredTheme.current) return;

    const prefsTheme = loadClientPreferences()?.theme;
    restoredTheme.current = true;

    if (prefsTheme) {
      lastPersistedTheme.current = prefsTheme;
      setTheme(prefsTheme);
    }
  }, [mounted, setTheme]);

  // Persist theme when it changes after hydration — not on every render.
  useEffect(() => {
    if (!mounted || status !== "authenticated" || !theme) return;
    if (lastPersistedTheme.current === theme) return;

    saveClientPreferences({ theme: theme as "light" | "dark" | "system" });
    lastPersistedTheme.current = theme;
  }, [mounted, status, theme]);

  return null;
}
