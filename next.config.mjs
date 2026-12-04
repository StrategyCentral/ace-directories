/** @type {import('next').NextConfig} */

const securityHeaders = [
  { key: "Strict-Transport-Security", value: "max-age=31536000" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // Nobody else may put the site in a frame (clickjacking). Staff and owner
  // pages tighten this to DENY below.
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'self'" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(self)" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
];
// Staff and firm-owner pages are never embedded anywhere: refuse framing.
const noFraming = [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
];

const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Firm and practice pages use 7-day ISR. Cap the in-memory page cache so a
  // crawler walking 2,500 sitemap URLs cannot fill RAM (18 Nov leak, 12 GB).
  cacheMaxMemorySize: 32 * 1024 * 1024,
  // next/image is not used, so no remote image hosts are allowed through the
  // /_next/image optimiser (it was "**", an open image proxy).
  experimental: { optimizePackageImports: ["framer-motion"] },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      { source: "/admin", headers: noFraming },
      { source: "/admin/:path*", headers: noFraming },
      { source: "/dashboard", headers: noFraming },
      { source: "/dashboard/:path*", headers: noFraming },
    ];
  },
};
export default nextConfig;
