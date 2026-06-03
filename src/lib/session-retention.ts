/** Server-side chat session retention (matches refresh-token / client prefs TTL). */
export const SESSION_RETENTION_DAYS = 7;

export const SESSION_RETENTION_MS =
  SESSION_RETENTION_DAYS * 24 * 60 * 60 * 1000;

export function sessionRetentionCutoff(now = Date.now()): Date {
  return new Date(now - SESSION_RETENTION_MS);
}
