import { cache } from 'react';

const API_BASE = process.env.NEXT_PUBLIC_API_URL;

export const fixUrl = (path?: string): string => {
    if (!path) return `${API_BASE}/images/default.png`;
    if (path.startsWith('http')) return path;
    return `${API_BASE}${path.startsWith('/') ? '' : '/'}${path}`;
};

export const getProductDetail = cache(async (slug: string) => {
    try {
        const res = await fetch(`${API_BASE}/api/product-detail/${slug}`, {
            next: { revalidate: 1800 },
        });

        if (!res.ok) return null;
        const json = await res.json();
        if (!json.success) return null;

        const item = json.data;
        item.ImageUrl = fixUrl(item.ImageUrl);
        item.Images = item.Images?.map(fixUrl) || [];

        return item;
    } catch {
        return null;
    }
});
