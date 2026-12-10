export const SITE_URL = "https://acticossportsandevents.com";

/** Stable, human-readable member ID derived from the unique user UUID. */
export function memberIdFromUserId(userId: string): string {
  const compact = userId.replace(/[^a-z0-9]/gi, "").toUpperCase();
  return `ACS-${compact.slice(0, 12).padEnd(12, "0")}`;
}

/** Unique QR destination for a registered account. */
export function digitalIdUrl(userId: string): string {
  return `${SITE_URL}/verify/${encodeURIComponent(userId)}`;
}
