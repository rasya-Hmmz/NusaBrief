interface Bucket {
  timestamps: number[];
}

export const MAX_RATE_LIMIT_BUCKETS = 5_000;

const buckets = new Map<string, Bucket>();
let lastPruneAt = 0;

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

export function resetRateLimitBuckets(): void {
  buckets.clear();
  lastPruneAt = 0;
}

export function getRateLimitBucketCount(): number {
  return buckets.size;
}

export function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number,
  nowMs = Date.now()
): RateLimitResult {
  const safeKey = key.slice(0, 128);

  if (nowMs - lastPruneAt > 60_000 || buckets.size >= MAX_RATE_LIMIT_BUCKETS) {
    for (const [k, b] of buckets.entries()) {
      const fresh = b.timestamps.filter((t) => nowMs - t < windowMs);
      if (fresh.length === 0) buckets.delete(k);
      else b.timestamps = fresh;
    }
    lastPruneAt = nowMs;

    // Hard memory cap against spoofed-IP flood (prevents OOM DoS)
    while (buckets.size >= MAX_RATE_LIMIT_BUCKETS) {
      const oldestKey = buckets.keys().next().value;
      if (oldestKey === undefined) break;
      buckets.delete(oldestKey);
    }
  }

  const bucket = buckets.get(safeKey) ?? { timestamps: [] };
  const recent = bucket.timestamps.filter((t) => nowMs - t < windowMs);

  if (recent.length >= limit) {
    const oldest = recent[0] ?? nowMs;
    const retryAfterSeconds = Math.max(1, Math.ceil((windowMs - (nowMs - oldest)) / 1000));
    bucket.timestamps = recent;
    buckets.set(safeKey, bucket);
    return { allowed: false, remaining: 0, retryAfterSeconds };
  }

  recent.push(nowMs);
  bucket.timestamps = recent;
  buckets.set(safeKey, bucket);
  return {
    allowed: true,
    remaining: Math.max(0, limit - recent.length),
    retryAfterSeconds: 0,
  };
}

function sanitizeIpToken(raw: string | null): string | null {
  if (!raw) return null;
  const first = raw.split(',')[0]?.trim() ?? '';
  const cleaned = first.replace(/[^a-fA-F0-9:.,-]/g, '').slice(0, 64);
  return cleaned.length > 0 ? cleaned : null;
}

export function getClientIp(request: Request): string {
  return (
    sanitizeIpToken(request.headers.get('x-vercel-forwarded-for')) ||
    sanitizeIpToken(request.headers.get('cf-connecting-ip')) ||
    sanitizeIpToken(request.headers.get('x-forwarded-for')) ||
    sanitizeIpToken(request.headers.get('x-real-ip')) ||
    'local'
  );
}
