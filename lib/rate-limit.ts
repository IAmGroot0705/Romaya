/**
 * Best-effort in-memory rate limit, keyed by user id.
 *
 * LIMITATION: Vercel serverless functions are not guaranteed to reuse the same
 * process between requests, so this resets per cold start. It stops accidental
 * rapid double-submits and light abuse from a single warm instance, but it is
 * not a substitute for a durable limiter (e.g. Upstash Redis) under real load.
 * Documented here rather than silently pretending it's a hard guarantee.
 */
const WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_WINDOW = 6;

const hits = new Map<string, number[]>();

export function isRateLimited(userId: string): boolean {
  const now = Date.now();
  const recent = (hits.get(userId) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(userId, recent);
  return recent.length > MAX_REQUESTS_PER_WINDOW;
}
