export const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
export const RATE_LIMIT_MAX_REQUESTS = 3;

const requestTimestampsByIp = new Map<string, number[]>();

export function getClientIp(request: Request): string {
  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) {
    const firstIp = forwardedFor.split(",")[0]?.trim();
    if (firstIp) {
      return firstIp;
    }
  }

  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) {
    return realIp;
  }

  return "unknown";
}

function pruneExpired(timestamps: number[], windowStart: number): number[] {
  return timestamps.filter((timestamp) => timestamp > windowStart);
}

export function checkTestimonyRateLimit(
  ip: string,
  now: number = Date.now(),
): { allowed: boolean; retryAfterSeconds: number } {
  const windowStart = now - RATE_LIMIT_WINDOW_MS;

  // Periodically prune stale IP buckets to avoid unbounded memory growth.
  if (requestTimestampsByIp.size > 500) {
    for (const [key, timestamps] of requestTimestampsByIp.entries()) {
      const active = pruneExpired(timestamps, windowStart);
      if (active.length === 0) {
        requestTimestampsByIp.delete(key);
      } else {
        requestTimestampsByIp.set(key, active);
      }
    }
  }

  const recent = pruneExpired(
    requestTimestampsByIp.get(ip) ?? [],
    windowStart,
  );

  if (recent.length >= RATE_LIMIT_MAX_REQUESTS) {
    const oldestInWindow = recent[0] ?? now;
    const retryAfterMs = Math.max(
      1000,
      oldestInWindow + RATE_LIMIT_WINDOW_MS - now,
    );
    requestTimestampsByIp.set(ip, recent);
    return {
      allowed: false,
      retryAfterSeconds: Math.ceil(retryAfterMs / 1000),
    };
  }

  recent.push(now);
  requestTimestampsByIp.set(ip, recent);
  return { allowed: true, retryAfterSeconds: 0 };
}

export function resetTestimonyRateLimit(): void {
  requestTimestampsByIp.clear();
}
