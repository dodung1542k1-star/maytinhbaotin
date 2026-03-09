import { cache } from 'react';

const API_BASE = process.env.NEXT_PUBLIC_API_URL;

export const fixUrl = (path?: string): string => {
    if (!path) return `${API_BASE}/images/default.png`;
    if (path.startsWith('http') || path.startsWith('//')) return path;
    return `${API_BASE}${path.startsWith('/') ? '' : '/'}${path}`;
};

// Sử dụng cache() để tránh fetch trùng lặp giữa Metadata và Page
export const resolveSlug = cache(async (slug: string) => {
    try {
        const res = await fetch(`${API_BASE}/api/resolve/${slug}`, {
            next: { revalidate: 3600 }, 
        });

        // Nếu 404 thì trả về null luôn, không cần log error ra màn hình console
        if (res.status === 404) return null;

        if (!res.ok) {
            // Chỉ log lỗi nếu là lỗi server (500) hoặc lỗi khác
            console.warn(`[API Info] Slug "${slug}" is not a product/category.`);
            return null;
        }

        const result = await res.json();
        return (result && result.success !== false) ? result : null;
    } catch (error) {
        // Chỉ log khi mất kết nối mạng hoặc lỗi fetch nghiêm trọng
        return null;
    }
});



export const getProductDetail = cache(async (slug: string) => {
    try {
        const res = await fetch(`${API_BASE}/api/product-detail/${slug}`, {
            next: { revalidate: 10 },
        });

        if (!res.ok) return null;

        const json = await res.json();
        if (!json || !json.success || !json.data) return null;

        const item = json.data;
        // Chuẩn hóa ảnh
        if (item.ImageUrl) item.ImageUrl = fixUrl(item.ImageUrl);
        if (item.Images && Array.isArray(item.Images)) {
            item.Images = item.Images.map((img: any) => fixUrl(img));
        }

        return item;
    } catch (error) {
        console.error(`[Fetch Error] getProductDetail:`, error);
        return null;
    }
});