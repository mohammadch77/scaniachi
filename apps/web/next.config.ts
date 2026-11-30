import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: ['@scaniachi/shared'],
  images: {
    unoptimized: true, // Self-hosted Iranian server resilient mode (zero external image CDN dependency)
  },
  poweredByHeader: false, // Security: hide X-Powered-By
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        ],
      },
    ];
  },
};

export default nextConfig;
