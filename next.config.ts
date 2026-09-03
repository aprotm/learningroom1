import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ['127.0.0.1', 'localhost'],

  // Tối ưu images (disable optimization để giảm tải lần đầu)
  images: {
    unoptimized: true,
  },

  // Firebase Admin chạy server-side
  serverExternalPackages: ['firebase-admin'],
};

export default nextConfig;
