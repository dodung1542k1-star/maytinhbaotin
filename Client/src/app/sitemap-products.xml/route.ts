import { NextResponse } from 'next/server';

export async function GET() {
  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL;

  try {
    const res = await fetch(`${API_URL}/api/all-products-sitemap`, { 
      next: { revalidate: 3600 } 
    });
    const data = await res.json();
    
    if (!data.success) {
      return new NextResponse('Error loading products', { status: 500 });
    }

    const products = data.data || [];

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
    <urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
    <url>
        <loc>${SITE_URL}</loc>
        <lastmod>${new Date().toISOString()}</lastmod>
        <changefreq>daily</changefreq>
        <priority>1.0</priority>
    </url>
    ${products.map((item: any) => `
    <url>
        <loc>${SITE_URL}/${item.slug || item.SeName}</loc>
        <lastmod>${item.updatedOn ? new Date(item.updatedOn).toISOString() : new Date().toISOString()}</lastmod>
        <changefreq>weekly</changefreq>
        <priority>0.8</priority>
    </url>`).join('')}
    </urlset>`.trim();

    return new NextResponse(xml, {
      headers: { 
        'Content-Type': 'application/xml',
        'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate' 
      },
    });
  } catch (e) {
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}