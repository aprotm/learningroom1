import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ['127.0.0.1', 'localhost'],

  // Tắt dev overlay indicator để không che khuất các nút điều hướng góc trái
  devIndicators: false,

  // Tối ưu images (disable optimization để giảm tải lần đầu)
  images: {
    unoptimized: true,
  },

  // Firebase Admin chạy server-side
  serverExternalPackages: ['firebase-admin'],

  // Optimize package imports to speed up compilation
  experimental: {
    optimizePackageImports: [
      'lucide-react',
      '@base-ui/react',
    ],
  },

  // Đảm bảo Vercel Serverless Function đóng gói toàn bộ dữ liệu đề thi và json
  outputFileTracingIncludes: {
    '/*': ['./src/data/**/*', './src/data/exams/**/*', './src/data/db/**/*'],
    '/api/**/*': ['./src/data/**/*', './src/data/exams/**/*', './src/data/db/**/*'],
  },

  // HTTP Security Headers (OWASP & Hardening Best Practices)
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'on',
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'origin-when-cross-origin',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=(), browsing-topics=()',
          },
        ],
      },
    ];
  },
};

export default nextConfig;
