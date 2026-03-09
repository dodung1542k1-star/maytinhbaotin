import React from 'react';
import Header from '~/components/layout/Header/Header';
import Foofer from '~/components/layout/Foofer/Foofer';
import { Metadata } from 'next';
import { resolveSlug } from '~/lib/resolve.api';

type Props = {
    children: React.ReactNode;
    params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
    const { slug } = await params;
    const resolved = await resolveSlug(slug);

    if (!resolved?.success) return { title: 'Không tìm thấy' };

    const data = resolved.data;
    const title = data.MetaTitle || data.Name || data.Title || 'Cửa hàng';
    const description = data.MetaDescription || data.ShortDescription || 'Mô tả mặc định';
    const keywords = data.MetaKeywords || '';
    const imageUrl = data.ImageUrl || '/default-share-image.jpg'; // Nên có ảnh mặc định

    return {
        title: title,
        description: description,
        keywords: keywords,
        alternates: {
            canonical: `/${slug}`,
        },
        // --- THÊM PHẦN NÀY ĐỂ HIỂN THỊ ĐẸP TRÊN MẠNG XÃ HỘI ---
        openGraph: {
            title: title,
            description: description,
            url: `/${slug}`,
            siteName: 'Tên Thương Hiệu Của Bạn',
            images: [
                {
                    url: imageUrl,
                    width: 1200,
                    height: 630,
                    alt: title,
                },
            ],
            type: 'website',
        },
        twitter: {
            card: 'summary_large_image',
            title: title,
            description: description,
            images: [imageUrl],
        },
        // --- QUAN TRỌNG: KHAI BÁO CHO BOT GOOGLE ---
        robots: {
            index: true,
            follow: true,
            googleBot: {
                index: true,
                follow: true,
                'max-video-preview': -1,
                'max-image-preview': 'large',
                'max-snippet': -1,
            },
        },
    };
}
export default function ProductLayout({ children }: Props) {
    return (
        <>
            <Header />
            <main>{children}</main>
            <Foofer />
        </>
    );
}
