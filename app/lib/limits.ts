// Simple in-memory sliding-window limiter.
// It lives in the memory of one server instance, so it is a best-effort guard:
// see ARCHITECTURE.md for what happens when the app runs on several instances.
export function createLimiter(max: number, windowMs: number) {
  const hits = new Map<string, number[]>();

  return {
    // Returns true and records the hit if the key is under the limit.
    allow(key: string, now = Date.now()): boolean {
      const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
      if (recent.length >= max) {
        hits.set(key, recent);
        return false;
      }
      recent.push(now);
      hits.set(key, recent);

      // Keep memory small: drop keys whose hits have all expired
      if (hits.size > 5000) {
        for (const [k, times] of hits) {
          if (times.every((t) => now - t >= windowMs)) hits.delete(k);
        }
      }
      return true;
    },
  };
}
