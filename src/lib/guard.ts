/**
 * Abuse protection for a public demo: optional access code, per-IP rate limits
 * and a daily cap on AI calls. State is in memory, so on serverless hosts each
 * instance counts separately; that is enough to stop casual abuse of a demo.
 * Use a shared store (e.g. Redis) for stricter limits.
 */

type Bucket = { count: number; reset: number };
const buckets = new Map<string, Bucket>();
let day = { date: "", count: 0 };

export function rateLimit(key: string, limit: number, windowMs: number, now = Date.now()): boolean {
  const b = buckets.get(key);
  if (!b || now > b.reset) {
    buckets.set(key, { count: 1, reset: now + windowMs });
    if (buckets.size > 5000) for (const [k, v] of buckets) if (now > v.reset) buckets.delete(k);
    return true;
  }
  if (b.count >= limit) return false;
  b.count++;
  return true;
}

export function dailyCap(limit: number, now = new Date()): boolean {
  const d = now.toISOString().slice(0, 10);
  if (day.date !== d) day = { date: d, count: 0 };
  if (day.count >= limit) return false;
  day.count++;
  return true;
}

export function resetGuards() {
  buckets.clear();
  day = { date: "", count: 0 };
}

/**
 * Client IP for rate limiting. The left-most X-Forwarded-For entry is written by
 * the client and can be forged, so we take the entry added by our own proxy:
 * TRUSTED_PROXY_HOPS from the right (default 1, which fits Vercel and a single
 * reverse proxy). With no proxy header at all, everyone shares one bucket.
 */
export function clientIp(req: Request): string {
  const hops = Math.max(1, Number(process.env.TRUSTED_PROXY_HOPS || 1));
  const chain = (req.headers.get("x-forwarded-for") ?? "").split(",").map((x) => x.trim()).filter(Boolean);
  if (chain.length) return chain[Math.max(0, chain.length - hops)];
  return (req.headers.get("x-real-ip") || "local").trim();
}

export type GuardResult = { ok: true } | { ok: false; status: number; error: string };

export function checkRequest(req: Request, kind: "turn" | "assess"): GuardResult {
  const code = process.env.DEMO_ACCESS_CODE;
  if (code && req.headers.get("x-access-code") !== code) {
    return { ok: false, status: 401, error: "access_code" };
  }
  const ip = clientIp(req);
  const perTen = kind === "turn" ? Number(process.env.RATE_TURNS_PER_10MIN || 40) : Number(process.env.RATE_ASSESS_PER_10MIN || 6);
  if (!rateLimit(`${kind}:${ip}`, perTen, 10 * 60 * 1000)) {
    return { ok: false, status: 429, error: "rate_limited" };
  }
  if (!dailyCap(Number(process.env.DAILY_AI_CALL_LIMIT || 1000))) {
    return { ok: false, status: 429, error: "daily_limit" };
  }
  return { ok: true };
}
