import { NextResponse } from 'next/server';

export async function GET() {
  const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL;

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap>
    <loc>${SITE_URL}/sitemap-products.xml</loc>
  </sitemap>
  <sitemap>
    <loc>${SITE_URL}/sitemap-categories.xml</loc>
  </sitemap>
  <sitemap>
    <loc>${SITE_URL}/sitemap-articles.xml</loc>
  </sitemap>
  <sitemap>
    <loc>${SITE_URL}/sitemap-page.xml</loc>
  </sitemap>
</sitemapindex>`.trim();

  return new NextResponse(xml, {
    headers: { 
      'Content-Type': 'application/xml',
      'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate' 
    },
  });
}