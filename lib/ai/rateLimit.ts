const buckets = new Map<string, number[]>();

/**
 * Best-effort limiter for serverless instances. It is not a replacement for a
 * WAF or a shared Redis limiter, but it stops casual bursts on a demo deploy.
 */
export function checkRateLimit(
  key: string,
  limit = 10,
  windowMs = 10 * 60 * 1000,
): boolean {
  const now = Date.now();
  const cutoff = now - windowMs;
  const recent = (buckets.get(key) ?? []).filter((timestamp) => timestamp > cutoff);

  if (recent.length >= limit) {
    buckets.set(key, recent);
    return false;
  }

  recent.push(now);
  buckets.set(key, recent);
  return true;
}