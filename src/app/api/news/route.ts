import { NextRequest, NextResponse } from 'next/server';
import { getMarketNews } from '@/lib/news-feed';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get('category');
  const lang = searchParams.get('lang');
  const refresh = searchParams.get('refresh') === '1';

  const feed = await getMarketNews(refresh);

  let articles = feed.articles;
  if (category === 'idx' || category === 'global' || category === 'forex') {
    articles = articles.filter((a) => a.category === category);
  }
  if (lang === 'id' || lang === 'en') {
    articles = articles.filter((a) => a.language === lang);
  }

  return NextResponse.json({
    ...feed,
    articles,
  });
}
