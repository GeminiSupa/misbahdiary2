import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        // Two lines that only pointed to the guide.
        source: "/services/secp-registration",
        destination: "/secp-company-registration-pakistan",
        permanent: true,
      },
      {
        source: "/ur/services/secp-registration",
        destination: "/ur/secp-company-registration-pakistan",
        permanent: true,
      },
      {
        source: "/subscription",
        destination: "/",
        permanent: false,
      },
      {
        source: "/blog/free-trial-to-paid-lawyer-diary",
        destination: "/blog/first-month-with-lawyer-diary",
        permanent: true,
      },
    ];
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com", pathname: "/**" },
      { protocol: "https", hostname: "picsum.photos", pathname: "/**" },
      { protocol: "https", hostname: "res.cloudinary.com", pathname: "/**" },
      { protocol: "https", hostname: "i.imgur.com", pathname: "/**" },
      { protocol: "https", hostname: "images.pexels.com", pathname: "/**" },
      { protocol: "https", hostname: "cdn.pixabay.com", pathname: "/**" },
      // Supabase Storage (public buckets): <project>.supabase.co
      { protocol: "https", hostname: "*.supabase.co", pathname: "/**" },
    ],
  },
  // Reduce bundle size
  experimental: {
    optimizePackageImports: [
      '@radix-ui/react-alert-dialog',
      '@radix-ui/react-dialog',
      '@radix-ui/react-select',
      'lucide-react',
      'recharts',
      '@supabase/ssr',
      '@supabase/supabase-js',
    ],
  },

  // Turbopack configuration (Next.js 16 default)
  turbopack: {},

  // Headers for security
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'on'
          },
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN'
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
