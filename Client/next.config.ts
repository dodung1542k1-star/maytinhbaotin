/** @type {import('next').NextConfig} */
const nextConfig = {
  // 1. Quản lý biến môi trường trực tiếp trong config (hoặc dùng file .env)
  env: {
    NEXT_PUBLIC_API_URL: 'http://localhost:8080',
    NEXT_PUBLIC_SITE_URL: 'http://localhost:3000',
    GEMINI_API_KEY :'AIzaSyBc93GMTG545WgPy1oerTX5hTvsEbsPvVE',
  },

  images: {
    remotePatterns: [
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '8080',
        pathname: '/**', // Cho phép tất cả các đường dẫn ảnh từ server này
      },
    ],
  },

  // 2. Cấu hình REWRITES - Đây là "Proxy" xịn của Next.js
  async rewrites() {
    return [
      {
        // Khi bạn fetch('/api-backend/posts'), nó sẽ tự hiểu là gọi đến server 8080
        source: '/api-backend/:path*',
        destination: 'http://localhost:8080/:path*', 
      },
    ];
  },

  experimental: {
    optimizeCss: false,
  },

  async headers() {
    if (process.env.NODE_ENV === 'development') return [];

    return [
      {
        source: '/_next/static/css/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        source: '/_next/static/chunks/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
    ];
  },
};

export default nextConfig;