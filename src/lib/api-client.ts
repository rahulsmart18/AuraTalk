"use client";

/**
 * Client-side fetch helper for the JSON API.
 *
 * Auth uses httpOnly cookies, so no tokens are handled here. When a request is
 * rejected because the short-lived access token expired, we transparently hit
 * `/api/auth/refresh` once and retry the original request.
 */

export class ApiRequestError extends Error {
  status: number;
  code?: string;
  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = "ApiRequestError";
    this.status = status;
    this.code = code;
  }
}

type RequestOptions = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  signal?: AbortSignal;
  /** Internal: prevents infinite refresh loops. */
  _retried?: boolean;
};

async function refreshOnce(): Promise<boolean> {
  try {
    const res = await fetch("/api/auth/refresh", { method: "POST" });
    return res.ok;
  } catch {
    return false;
  }
}

export async function apiRequest<T = unknown>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const { method = "GET", body, signal, _retried } = options;

  const res = await fetch(path, {
    method,
    signal,
    headers: body !== undefined ? { "Content-Type": "application/json" } : undefined,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (res.status === 401 && !_retried) {
    const data = (await res.clone().json().catch(() => null)) as
      | { code?: string }
      | null;
    if (data?.code === "unauthenticated" || data?.code === "session_expired") {
      const refreshed = await refreshOnce();
      if (refreshed) {
        return apiRequest<T>(path, { ...options, _retried: true });
      }
    }
  }

  let json: unknown = null;
  try {
    json = await res.json();
  } catch {
    // empty body
  }

  if (!res.ok) {
    const err = json as { error?: string; code?: string } | null;
    throw new ApiRequestError(
      err?.error ?? "Request failed",
      res.status,
      err?.code,
    );
  }

  return json as T;
}
