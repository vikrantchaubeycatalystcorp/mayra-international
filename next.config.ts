import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      { protocol: "https", hostname: "imagedelivery.net" },
      { protocol: "https", hostname: "*.r2.cloudflarestorage.com" },
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "drive.google.com" },
      { protocol: "https", hostname: "upload.wikimedia.org" },
      { protocol: "https", hostname: "www.mayrainternational.com" },
      { protocol: "https", hostname: "cdn.mayrainternational.com" },
      { protocol: "https", hostname: "flagcdn.com" },
      { protocol: "https", hostname: "cdn.jsdelivr.net" },
      { protocol: "https", hostname: "i.ytimg.com" },
      { protocol: "https", hostname: "img.youtube.com" },
    ],
    dangerouslyAllowSVG: false,
    contentDispositionType: "attachment",
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },
  serverExternalPackages: ['pdf-parse', 'mammoth', '@prisma/client', '.prisma/client'],
  experimental: {
    optimizePackageImports: [
      "lucide-react",
      "framer-motion",
      "date-fns",
      "@radix-ui/react-accordion",
      "@radix-ui/react-dialog",
      "@radix-ui/react-dropdown-menu",
      "@radix-ui/react-popover",
      "@radix-ui/react-select",
      "@radix-ui/react-tabs",
      "@radix-ui/react-tooltip",
    ],
  },
  async redirects() {
    return [
      // /articles was a placeholder page; editorial content lives under /news.
      { source: "/articles", destination: "/news", permanent: true },
      // The old split child sitemaps were merged into the single /sitemap.xml.
      { source: "/sitemaps/sitemap/:id.xml", destination: "/sitemap.xml", permanent: true },
    ];
  },
  // Enable compression and optimize output
  compress: true,
  poweredByHeader: false,
  reactStrictMode: true,
};

export default nextConfig;
