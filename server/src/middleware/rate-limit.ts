import type { MiddlewareHandler } from "hono";

type Bucket = { count: number; resetAt: number };
const buckets = new Map<string, Bucket>();

function clientIp(headers: Headers): string {
  const cf = headers.get("cf-connecting-ip");
  if (cf) return cf.trim();
  const xff = headers.get("x-forwarded-for");
  if (xff) return xff.split(",")[0]?.trim() || "unknown";
  return headers.get("x-real-ip")?.trim() || "unknown";
}

export function rateLimit({
  prefix,
  max,
  windowMs,
}: {
  prefix: string;
  max: number;
  windowMs: number;
}): MiddlewareHandler {
  return async (c, next) => {
    const now = Date.now();
    const key = `${prefix}:${clientIp(c.req.raw.headers)}`;
    const existing = buckets.get(key);

    if (!existing || existing.resetAt <= now) {
      buckets.set(key, { count: 1, resetAt: now + windowMs });
    } else if (existing.count >= max) {
      const retryAfter = Math.max(1, Math.ceil((existing.resetAt - now) / 1000));
      c.header("Retry-After", String(retryAfter));
      return c.json(
        { success: false, error: { message: "Too many requests. Please try again later." } },
        429,
      );
    } else {
      existing.count += 1;
    }

    if (buckets.size > 5000) {
      for (const [entryKey, bucket] of buckets) {
        if (bucket.resetAt <= now) buckets.delete(entryKey);
      }
    }

    await next();
  };
}
