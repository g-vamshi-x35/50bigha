import type { NextConfig } from "next";

const isProd = process.env.NODE_ENV === "production";

/** Security headers sent with every response (the page CSP is added per request in proxy.ts). */
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Cross-Origin-Resource-Policy", value: "same-origin" },
  { key: "X-DNS-Prefetch-Control", value: "off" },
  // Browsers only honour HSTS over HTTPS; sent in production builds.
  ...(isProd ? [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" }] : []),
];

const nextConfig: NextConfig = {
  // Don't advertise the framework, and never ship source maps to browsers.
  poweredByHeader: false,
  productionBrowserSourceMaps: false,
  images: {
    // Only optimise our own site photos, brand files and owner-uploaded photos.
    localPatterns: [
      { pathname: "/images/**", search: "" },
      { pathname: "/brand/**", search: "" },
      { pathname: "/api/uploads/**", search: "" },
    ],
    qualities: [70, 75],
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // API answers are private and must never be cached by browsers or proxies.
      // No Access-Control-Allow-Origin header is sent anywhere, so other websites can't read API responses (CORS).
      { source: "/api/:path*", headers: [{ key: "Cache-Control", value: "no-store" }] },
      // Uploaded photos are public images: cache them, and don't let browsers treat them as anything else.
      {
        source: "/api/uploads/:path*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
          { key: "Content-Security-Policy", value: "default-src 'none'; sandbox" },
        ],
      },
    ];
  },
};

export default nextConfig;
