import { CartProvider } from '~/components/contexts/CartContext';
import 'leaflet/dist/leaflet.css';
import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import '~/components/globalStyles/GlobalStyles.scss';

const geistSans = Geist({
    variable: '--font-geist-sans',
    subsets: ['latin'],
});

const geistMono = Geist_Mono({
    variable: '--font-geist-mono',
    subsets: ['latin'],
});
const API_BASE = process.env.NEXT_PUBLIC_API_URL;
// --- PHẦN SEO ĐỘNG TỪ DATABASE ---
// --- PHẦN SEO ĐỘNG TỪ DATABASE ---
export async function generateMetadata(): Promise<Metadata> {
    // Xác định URL cơ sở dựa trên môi trường (Dev hay Prod)
    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

    try {
        const res = await fetch(`${API_BASE}/api/seo/public/home-seo`, {
            next: { revalidate: 60 },
        });
        const seoData = await res.json();

        return {
            metadataBase: new URL(baseUrl), // THÊM DÒNG NÀY
            title: seoData['commonsettings.defaulttitle'],
            description: seoData['commonsettings.defaultmetadescription'],
            keywords: seoData['commonsettings.defaultmetakeywords'],
            openGraph: {
                title: seoData['commonsettings.defaulttitle'],
                description: seoData['commonsettings.defaultmetadescription'],
                images: [`${API_BASE}/images/head-icon.png`],
            },
        };
    } catch (error) {
        return {
            metadataBase: new URL(baseUrl), // CŨNG PHẢI THÊM VÀO ĐÂY
            title: 'Máy Tính Bảo Tín - Laptop & Linh Kiện',
            description: 'Chuyên cung cấp linh kiện máy tính uy tín',
        };
    }
}
export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="vi">
            <head>
                <meta name="viewport" content="width=device-width, initial-scale=1.0"></meta>
                <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.6.0/css/all.min.css" integrity="sha512-Kc323vGBEqzTmouAECnVceyQqyqdsSiqLQISBL29aUW4U/M7pSPA/gEUZQqv1cwx4OnYxTxve5UMg5GT6L4JJg==" crossOrigin="anonymous" referrerPolicy="no-referrer" />
                {/* Next.js tự quản lý viewport và charset qua Metadata API nên không cần thẻ meta thủ công ở đây */}
            </head>
            <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
                <CartProvider>{children}</CartProvider>
            </body>
        </html>
    );
}
