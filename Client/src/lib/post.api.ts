import { cache } from 'react';

const API_BASE = process.env.NEXT_PUBLIC_API_URL;

export const fixUrl = (path?: string): string => {
    if (!path) return `${API_BASE}/images/default.png`;
    if (path.startsWith('http')) return path;
    return `${API_BASE}${path.startsWith('/') ? '' : '/'}${path}`;
};
// Hàm tạo slug từ Tiếng Việt có dấu
const createSlug = (str: string) => {
    if (!str) return '';
    str = str.toLowerCase();
    str = str.replace(/à|á|ạ|ả|ã|â|ầ|ấ|ậ|ẩ|ẫ|ă|ằ|ắ|ặ|ẳ|ẵ/g, "a");
    str = str.replace(/è|é|ẹ|ẻ|ẽ|ê|ề|ế|ệ|ể|ễ/g, "e");
    str = str.replace(/ì|í|ị|ỉ|ĩ/g, "i");
    str = str.replace(/ò|ó|ọ|ỏ|õ|ô|ồ|ố|ộ|ổ|ỗ|ơ|ờ|ớ|ợ|ở|ỡ/g, "o");
    str = str.replace(/ù|ú|ụ|ủ|ũ|ư|ừ|ứ|ự|ử|ữ/g, "u");
    str = str.replace(/ỳ|ý|ỵ|ỷ|ỹ/g, "y");
    str = str.replace(/đ/g, "d");
    str = str.replace(/([^0-9a-z-\s])/g, ''); // Xóa ký tự đặc biệt
    str = str.replace(/(\s+)/g, '-'); // Thay khoảng trắng bằng dấu -
    str = str.replace(/-+/g, '-'); // Lọc dấu - trùng lặp
    str = str.replace(/^-+|-+$/g, ''); // Cắt dấu - ở đầu và cuối
    return str;
};
export const getPostsByCategory = cache(async (slug: string) => {
    try {
        const res = await fetch(`${API_BASE}/api/all-categories-posts/${slug}`, {
            next: { revalidate: 3600 },
        });

        if (!res.ok) return null;
        const json = await res.json();
        const data = json.data; 

        if (data && Array.isArray(data.posts)) {
            data.posts = data.posts.map((post: any) => {
                // NẾU BACKEND KHÔNG CÓ SLUG, TỰ TẠO TỪ TITLE
                const generatedSlug = post.slug || post.Slug || createSlug(post.title || post.Title);

                return {
                    ...post,
                    slug: generatedSlug || post.id.toString(), // Ưu tiên slug vừa tạo
                    imageUrl: fixUrl(post.imageUrl || post.ImageUrl || ''),
                };
            });
        }
        return data; 
    } catch (error) {
        console.error('Lỗi getPostsByCategory:', error);
        return null;
    }
});
export const getPostDetail = cache(async (slug: string) => {
    try {
        const res = await fetch(`${API_BASE}/api/post/${slug}`, {
            next: { revalidate: 3600 },
        });

        if (!res.ok) return null;
        const json = await res.json();

        if (json.success && json.data) {
            const post = json.data;
            return {
                ...post,
                imageUrl: fixUrl(post.imageUrl || post.ImageUrl || ''),
            };
        }
        return null;
    } catch (error) {
        console.error('Lỗi getPostDetail:', error);
        return null;
    }
});

export const getTopicDetail = cache(async (slug: string) => {
    try {
        const res = await fetch(`${API_BASE}/api/seo/topic-by-slug/${slug}`, {
            next: { revalidate: 3600 },
        });

        if (!res.ok) return null;
        const data = await res.json();

        // Kiểm tra nếu data hợp lệ (Backend bạn trả về Object trực tiếp)
        if (data && data.Title) {
            return data; 
        }
        return null;
    } catch (error) {
        console.error('Lỗi getTopicDetail:', error);
        return null;
    }
});