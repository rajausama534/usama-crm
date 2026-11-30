import type { NextConfig } from "next";

// Browser security headers on every page (security audit 30 Nov 2026). The CSP only limits framing, plugins,
// <base> and form targets, so it cannot break the app's own scripts, styles, Supabase or image hosts.
const SECURITY_HEADERS = [
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(self), geolocation=(self), payment=()" },
];

const nextConfig: NextConfig = {
  async headers() {
    return [{ source: "/:path*", headers: SECURITY_HEADERS }];
  },
  // The floating dev badge covered the user's name in the sidebar; it only exists in local dev.
  devIndicators: false,
  // Addresses from the old CRM that people have saved or that the Chrome extension opens.
  async redirects() {
    return [
      { source: "/unit-finder.html", destination: "/unit-finder", permanent: true },
      { source: "/owner-finder", destination: "/market/owner-finder", permanent: true },
      { source: "/owner-finder.html", destination: "/market/owner-finder", permanent: true },
      { source: "/cluster-guide", destination: "/market/cluster-guide", permanent: true },
      { source: "/cluster-guide.html", destination: "/market/cluster-guide", permanent: true },
    ];
  },
  // Client links already sent on WhatsApp must keep working, without a login.
  async rewrites() {
    return {
      beforeFiles: [
        { source: "/breakdown.html", destination: "/share/breakdown" },
        { source: "/breakdown", has: [{ type: "query", key: "d" }], destination: "/share/breakdown" },
        { source: "/breakdown", has: [{ type: "query", key: "data" }], destination: "/share/breakdown" },
      ],
      afterFiles: [],
      fallback: [],
    };
  },
};

export default nextConfig;
