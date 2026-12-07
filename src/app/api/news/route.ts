import { NextRequest, NextResponse } from 'next/server';
import { getMarketNews } from '@/lib/news-feed';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

let lastForcedRefreshAt = 0;
const REFRESH_COOLDOWN_MS = 20_000;

export async function GET(request: NextRequest) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`news:${ip}`, 40, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: 'Terlalu banyak permintaan. Coba lagi sebentar lagi.' },
      {
        status: 429,
        headers: { 'Retry-After': String(rl.retryAfterSeconds) },
      }
    );
  }

  const { searchParams } = new URL(request.url);
  const category = searchParams.get('category');
  const lang = searchParams.get('lang');
  const wantsRefresh = searchParams.get('refresh') === '1';

  const now = Date.now();
  const allowForceRefresh = wantsRefresh && now - lastForcedRefreshAt >= REFRESH_COOLDOWN_MS;
  if (allowForceRefresh) {
    lastForcedRefreshAt = now;
  }

  const feed = await getMarketNews(allowForceRefresh);

  let articles = feed.articles;
  if (category === 'idx' || category === 'global' || category === 'forex') {
    articles = articles.filter((a) => a.category === category);
  }
  if (lang === 'id' || lang === 'en') {
    articles = articles.filter((a) => a.language === lang);
  }

  return NextResponse.json(
    {
      ...feed,
      articles,
    },
    {
      headers: {
        'Cache-Control': allowForceRefresh
          ? 'no-store'
          : 'public, s-maxage=60, stale-while-revalidate=120',
      },
    }
  );
}
