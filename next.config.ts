import type { NextConfig } from "next";
import { withPayload } from "@payloadcms/next/withPayload";
const siteHost = (() => {
  try {
    return process.env.NEXT_PUBLIC_SITE_URL ? new URL(process.env.NEXT_PUBLIC_SITE_URL).hostname : null;
  } catch {
    return null;
  }
})();

const remoteHosts = [
  "*.public.blob.vercel-storage.com",
  "zabeel-feed.vercel.app",
  "zabeelfeed.ae",
  "www.zabeelfeed.ae",
  "zabeelfeed.com",
  "www.zabeelfeed.com",
  ...(siteHost ? [siteHost] : []),
];

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [...new Set(remoteHosts)].map((hostname) => ({ protocol: "https" as const, hostname })),
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
        ],
      },
    ];
  },
  async redirects() {
    return [
      // Existing category/policy redirects
      { source: "/delivery-returns", destination: "/delivery-shipping", permanent: true },
      { source: "/shop/livestock/growth", destination: "/shop/livestock/sheep-goat-growth", permanent: true },
      { source: "/shop/livestock/breeding", destination: "/shop/livestock/sheep-goat-breeding", permanent: true },
      { source: "/shop/livestock/maintenance", destination: "/shop/livestock/sheep-goat-maintenance", permanent: true },
      // Legacy WordPress / WooCommerce page redirects (301)
      { source: "/about-us", destination: "/about", permanent: true },
      { source: "/about-us/", destination: "/about", permanent: true },
      { source: "/contact-us", destination: "/contact", permanent: true },
      { source: "/contact-us/", destination: "/contact", permanent: true },
      { source: "/our-services", destination: "/services", permanent: true },
      { source: "/faq", destination: "/faqs", permanent: true },
      { source: "/products", destination: "/shop", permanent: true },
      { source: "/privacy-policy", destination: "/privacy", permanent: true },
      { source: "/terms-and-conditions", destination: "/terms", permanent: true },
      { source: "/refund_returns", destination: "/refund-returns", permanent: true },
      { source: "/delivery-and-shipping", destination: "/delivery-shipping", permanent: true },
      { source: "/my-account", destination: "/account", permanent: true },
      { source: "/my-account/:path*", destination: "/account", permanent: true },
      { source: "/wp-login.php", destination: "/admin", permanent: true },
      { source: "/wp-admin", destination: "/admin", permanent: true },
      { source: "/wp-admin/:path*", destination: "/admin", permanent: true },
      // Legacy WooCommerce product-category redirects (301)
      { source: "/product-category/feed/horse", destination: "/shop/horses", permanent: true },
      { source: "/product-category/feed/horse/:sub*", destination: "/shop/horses", permanent: true },
      { source: "/product-category/feed/camel", destination: "/shop/camels", permanent: true },
      { source: "/product-category/feed/camel/:sub*", destination: "/shop/camels", permanent: true },
      { source: "/product-category/feed/ruminants", destination: "/shop/livestock", permanent: true },
      { source: "/product-category/feed/ruminants/:sub*", destination: "/shop/livestock", permanent: true },
      { source: "/product-category/feed/avian", destination: "/shop/birds", permanent: true },
      { source: "/product-category/feed/avian/:sub*", destination: "/shop/birds", permanent: true },
      { source: "/product-category/feed/poultry", destination: "/shop/poultry", permanent: true },
      { source: "/product-category/feed/poultry/:sub*", destination: "/shop/poultry", permanent: true },
      { source: "/product-category/feed/safari", destination: "/shop/exotics", permanent: true },
      { source: "/product-category/feed/safari/:sub*", destination: "/shop/exotics", permanent: true },
      { source: "/product-category/supplements", destination: "/shop/supplements", permanent: true },
      { source: "/product-category/supplements/:sub*", destination: "/shop/supplements", permanent: true },
      { source: "/product-category/fibres", destination: "/shop/fibres", permanent: true },
      { source: "/product-category/fibres/:sub*", destination: "/shop/fibres", permanent: true },
      { source: "/product-category/cereals", destination: "/shop/cereals", permanent: true },
      { source: "/product-category/cereals/:sub*", destination: "/shop/cereals", permanent: true },
      { source: "/product-category/feed", destination: "/shop", permanent: true },
      { source: "/product-category/:path*", destination: "/shop", permanent: true },
    ];
  },
};
export default withPayload(nextConfig, { devBundleServerPackages: false });
