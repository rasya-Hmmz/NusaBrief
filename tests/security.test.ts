import { describe, expect, it, beforeEach } from 'vitest';
import {
  checkRateLimit,
  getClientIp,
  getRateLimitBucketCount,
  MAX_RATE_LIMIT_BUCKETS,
  resetRateLimitBuckets,
} from '../src/lib/rate-limit';
import { isSafeHttpUrl, stripHtml } from '../src/lib/news-feed';
import { safeCsvCell } from '../src/lib/security';

describe('Security & Anti-Abuse Protections', () => {
  beforeEach(() => {
    resetRateLimitBuckets();
  });

  it('enforces sliding-window rate limits and returns Retry-After', () => {
    const now = 1_700_000_000_000;
    const r1 = checkRateLimit('api:1.2.3.4', 2, 60_000, now);
    const r2 = checkRateLimit('api:1.2.3.4', 2, 60_000, now + 100);
    const r3 = checkRateLimit('api:1.2.3.4', 2, 60_000, now + 200);

    expect(r1.allowed).toBe(true);
    expect(r2.allowed).toBe(true);
    expect(r3.allowed).toBe(false);
    expect(r3.remaining).toBe(0);
    expect(r3.retryAfterSeconds).toBeGreaterThan(0);
  });

  it('caps in-memory rate limit buckets under spoofed-IP flood (anti-OOM DoS)', () => {
    const now = 1_700_000_000_000;
    for (let i = 0; i < MAX_RATE_LIMIT_BUCKETS + 250; i++) {
      checkRateLimit(`flood:${i}`, 10, 60_000, now);
    }
    expect(getRateLimitBucketCount()).toBeLessThanOrEqual(MAX_RATE_LIMIT_BUCKETS);
  });

  it('sanitizes client IP headers and prioritizes trusted proxy headers', () => {
    const req = new Request('http://localhost/api/news', {
      headers: {
        'x-vercel-forwarded-for': '203.0.113.10, 10.0.0.1',
        'x-forwarded-for': '198.51.100.99; <script>alert(1)</script>',
      },
    });
    expect(getClientIp(req)).toBe('203.0.113.10');

    const hostileReq = new Request('http://localhost/api/news', {
      headers: {
        'x-forwarded-for': '  <script>alert(1)</script>  ',
      },
    });
    expect(getClientIp(hostileReq)).not.toContain('<');
    expect(getClientIp(hostileReq)).not.toContain('>');
  });

  it('blocks dangerous URL schemes and strips script/HTML payloads', () => {
    expect(isSafeHttpUrl('https://www.cnbcindonesia.com/market')).toBe(true);
    expect(isSafeHttpUrl('http://example.com/news')).toBe(true);
    expect(isSafeHttpUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeHttpUrl('data:text/html,<script>alert(1)</script>')).toBe(false);
    expect(isSafeHttpUrl('vbscript:msgbox(1)')).toBe(false);
    expect(isSafeHttpUrl('file:///etc/passwd')).toBe(false);

    expect(stripHtml('<script>evil()</script><b>IHSG</b> &amp; Rupiah')).toBe('IHSG & Rupiah');
  });

  it('neutralizes CSV formula injection payloads (CWE-1236)', () => {
    expect(safeCsvCell('=CMD|\' /C calc\'!A0')).toBe('"\'=CMD|\' /C calc\'!A0"');
    expect(safeCsvCell('+SUM(A1:A5)')).toBe('"\'+SUM(A1:A5)"');
    expect(safeCsvCell('@HYPERLINK("http://evil")')).toBe('"\'@HYPERLINK(""http://evil"")"');
    expect(safeCsvCell('-1+1')).toBe('"\'-1+1"');
    expect(safeCsvCell('Bank Central Asia Tbk')).toBe('"Bank Central Asia Tbk"');
    expect(safeCsvCell(6050)).toBe('6050');
  });
});
