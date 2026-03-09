import { NextResponse } from 'next/server';

function flattenCategories(items: any[]): any[] {
  let flat: any[] = [];
  items.forEach((item) => {
    flat.push(item);
    if (item.children && item.children.length > 0) {
      flat = flat.concat(flattenCategories(item.children));
    }
  });
  return flat;
}
export async function GET() {
  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL;

  try {
    const res = await fetch(`${API_URL}/api/categories/tree`, { 
      next: { revalidate: 0 } // Tạm thời để 0 để kiểm tra kết quả ngay
    });
    const data = await res.json();
    const rawCategories = data.data || [];
    const allCategories = flattenCategories(rawCategories);

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
    <urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
    ${allCategories.map((item: any) => {
    // KIỂM TRA: Ưu tiên SeName, nếu không có thì dùng slug, cuối cùng là id
    const path = item.SeName || item.slug || `category/${item.id}`;
    return `
    <url>
        <loc>${SITE_URL}</loc>
        <lastmod>${new Date().toISOString()}</lastmod>
        <changefreq>daily</changefreq>
        <priority>1.0</priority>
    </url>
    <url>
        <loc>${SITE_URL}/${path}</loc>
        <changefreq>monthly</changefreq>
        <priority>0.6</priority>
    </url>`;
    }).join('')}
    </urlset>`.trim();

    return new NextResponse(xml, {
      headers: { 
        'Content-Type': 'application/xml',
        'Cache-Control': 'no-store' 
      },
    });
  } catch (e) {
    return new NextResponse('Error loading categories', { status: 500 });
  }
}