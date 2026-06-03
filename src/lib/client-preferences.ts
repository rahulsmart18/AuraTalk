import type { ConversationStyle, PartnerGender } from "@/types/chat";
import { SESSION_RETENTION_MS } from "@/lib/session-retention";

const PREFS_KEY = "auratalk-prefs";
const HISTORY_CACHE_KEY = "auratalk-history-cache";
const AUTO_LOGIN_KEY = "auratalk-auto-login";

export type ClientPreferences = {
  v: 1;
  theme?: "light" | "dark" | "system";
  partnerGender: PartnerGender;
  conversationStyle: ConversationStyle;
  savedAt: number;
  expiresAt: number;
};

export type HistoryCacheEntry = {
  id: string;
  title: string;
  preview: string;
  lastMessageAt: string;
};

export type HistoryCache = {
  v: 1;
  userId: string;
  sessions: HistoryCacheEntry[];
  savedAt: number;
  expiresAt: number;
};

export type AutoLoginPrefs = {
  v: 1;
  enabled: boolean;
  savedAt: number;
  expiresAt: number;
};

function isExpired(expiresAt: number): boolean {
  return Date.now() > expiresAt;
}

function ttlExpiry(): number {
  return Date.now() + SESSION_RETENTION_MS;
}

export function loadClientPreferences(): ClientPreferences | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ClientPreferences;
    if (parsed.v !== 1 || isExpired(parsed.expiresAt)) {
      localStorage.removeItem(PREFS_KEY);
      return null;
    }
    return parsed;
  } catch {
    localStorage.removeItem(PREFS_KEY);
    return null;
  }
}

export function saveClientPreferences(
  partial: Partial<
    Pick<ClientPreferences, "theme" | "partnerGender" | "conversationStyle">
  >,
): ClientPreferences {
  const existing = loadClientPreferences();
  const next: ClientPreferences = {
    v: 1,
    theme: partial.theme ?? existing?.theme ?? "system",
    partnerGender: partial.partnerGender ?? existing?.partnerGender ?? "girl",
    conversationStyle:
      partial.conversationStyle ?? existing?.conversationStyle ?? "Friendly",
    savedAt: Date.now(),
    expiresAt: ttlExpiry(),
  };
  localStorage.setItem(PREFS_KEY, JSON.stringify(next));
  return next;
}

export function loadHistoryCache(userId: string): HistoryCache | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(HISTORY_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as HistoryCache;
    if (
      parsed.v !== 1 ||
      parsed.userId !== userId ||
      isExpired(parsed.expiresAt)
    ) {
      localStorage.removeItem(HISTORY_CACHE_KEY);
      return null;
    }
    return parsed;
  } catch {
    localStorage.removeItem(HISTORY_CACHE_KEY);
    return null;
  }
}

export function saveHistoryCache(
  userId: string,
  sessions: HistoryCacheEntry[],
): void {
  const payload: HistoryCache = {
    v: 1,
    userId,
    sessions: sessions.slice(0, 40),
    savedAt: Date.now(),
    expiresAt: ttlExpiry(),
  };
  localStorage.setItem(HISTORY_CACHE_KEY, JSON.stringify(payload));
}

export function loadAutoLoginPrefs(): AutoLoginPrefs | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(AUTO_LOGIN_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AutoLoginPrefs;
    if (parsed.v !== 1 || isExpired(parsed.expiresAt)) {
      localStorage.removeItem(AUTO_LOGIN_KEY);
      return null;
    }
    return parsed;
  } catch {
    localStorage.removeItem(AUTO_LOGIN_KEY);
    return null;
  }
}

export function saveAutoLoginPrefs(enabled: boolean): void {
  if (!enabled) {
    localStorage.removeItem(AUTO_LOGIN_KEY);
    return;
  }
  const payload: AutoLoginPrefs = {
    v: 1,
    enabled: true,
    savedAt: Date.now(),
    expiresAt: ttlExpiry(),
  };
  localStorage.setItem(AUTO_LOGIN_KEY, JSON.stringify(payload));
}

export function clearClientPreferences(): void {
  localStorage.removeItem(PREFS_KEY);
  localStorage.removeItem(HISTORY_CACHE_KEY);
  localStorage.removeItem(AUTO_LOGIN_KEY);
}
