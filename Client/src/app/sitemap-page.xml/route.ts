import { NextResponse } from 'next/server';

export async function GET() {
  const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL;
  const lastMod = new Date().toISOString();

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
    <urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
    <url>
        <loc>${SITE_URL}</loc>
        <lastmod>${lastMod}</lastmod>
        <changefreq>daily</changefreq>
        <priority>1.0</priority>
    </url>
    <url>
        <loc>${SITE_URL}/gioi-thieu</loc>
        <changefreq>monthly</changefreq>
        <priority>0.5</priority>
    </url>
     <url>
        <loc>${SITE_URL}/chinh-sach-bao-hanh</loc>
        <changefreq>monthly</changefreq>
        <priority>0.5</priority>
    </url>
     <url>
        <loc>${SITE_URL}/chinh-sach-giao-hang-va-hoan-tra</loc>
        <changefreq>monthly</changefreq>
        <priority>0.5</priority>
    </url>
     <url>
        <loc>${SITE_URL}/chinh-sach-bao-mat</loc>
        <changefreq>monthly</changefreq>
        <priority>0.5</priority>
    </url>
    <url>
        <loc>${SITE_URL}/dieu-khoan-su-dung</loc>
        <changefreq>monthly</changefreq>
        <priority>0.5</priority>
    </url>
     <url>
        <loc>${SITE_URL}/lien-he</loc>
        <changefreq>monthly</changefreq>
        <priority>0.5</priority>
    </url>
    </urlset>`.trim();
  return new NextResponse(xml, {
    headers: { 'Content-Type': 'application/xml' },
  });
}