export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 70);
}

export function uniqueSlug(value: string): string {
  const base = slugify(value) || "item";
  return `${base}-${crypto.randomUUID().slice(0, 6)}`;
}

export function nowIso(): string {
  return new Date().toISOString();
}
