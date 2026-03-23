import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * UUID helper for environments where `crypto.randomUUID()` is not available
 * (some browser contexts / older runtimes).
 */
export function randomId(prefix = ""): string {
  const c = globalThis.crypto as
    | (Crypto & { randomUUID?: () => string })
    | undefined;

  if (c?.randomUUID && typeof c.randomUUID === "function") {
    const id = c.randomUUID();
    return prefix ? `${prefix}_${id}` : id;
  }

  // RFC4122 version 4 UUID fallback.
  const bytes = new Uint8Array(16);
  if (c?.getRandomValues) c.getRandomValues(bytes);
  else {
    for (let i = 0; i < bytes.length; i++) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }

  // Per RFC4122 section 4.4.
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;

  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join(
    "",
  );

  const uuid = `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(
    12,
    16,
  )}-${hex.slice(16, 20)}-${hex.slice(20)}`;

  return prefix ? `${prefix}_${uuid}` : uuid;
}
