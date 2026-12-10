export const BLACKOUT_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Extracts the calendar date (YYYY-MM-DD) from a match schedule value.
 * Matches can be stored as a plain date, an ISO date-time, or "TBD".
 */
export function scheduleDateKey(scheduledAt: string | null | undefined): string | null {
  if (!scheduledAt) return null;
  const trimmed = scheduledAt.trim();
  if (!trimmed || /^tbd$/i.test(trimmed)) return null;
  const match = trimmed.match(/^(\d{4}-\d{2}-\d{2})/);
  if (!match) return null;
  return match[1];
}

export function isBlackoutDate(value: string | null | undefined): value is string {
  return Boolean(value && BLACKOUT_DATE_PATTERN.test(value.trim()));
}

/**
 * Today's date in the server's local timezone as YYYY-MM-DD.
 */
export function todayKey(): string {
  const now = new Date();
  const pad = (part: number) => String(part).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}
