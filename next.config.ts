import type { NextConfig } from "next";

// Security headers applied to every response. They harden the app against
// clickjacking, MIME sniffing, referrer leakage and protocol downgrade, and
// stop the browser from handing camera/mic/location to the page.
const securityHeaders = [
  // Force HTTPS for two years, including subdomains.
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  // No embedding in other sites' frames (clickjacking).
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  // Don't let the browser guess content types.
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Send only the origin (not the full path) when leaving the site.
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // The page asks for none of these device capabilities.
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
  // Content-Security-Policy: the directives that can't break the owners'
  // pages (their pixels, videos and embeds keep working) but close whole
  // attack classes: no plugins/<object>, no <base> hijack that would redirect
  // every relative script, no framing by other sites, and no mixed content.
  {
    key: "Content-Security-Policy",
    value: ["object-src 'none'", "base-uri 'self'", "frame-ancestors 'self'", "upgrade-insecure-requests"].join("; "),
  },
  // The full policy (where scripts may come from), in "report only" mode: it
  // blocks nothing yet, it only reports what it would block to
  // /api/csp-report (Vercel logs). Once the logs show only noise, rename the
  // key to Content-Security-Policy to enforce it. Inline scripts stay allowed
  // because Next.js and the pixels' loaders are inline.
  {
    key: "Content-Security-Policy-Report-Only",
    value: [
      "script-src 'self' 'unsafe-inline' https://connect.facebook.net https://analytics.tiktok.com https://www.googletagmanager.com https://*.google-analytics.com https://*.clarity.ms https://vercel.live",
      "object-src 'none'",
      "base-uri 'self'",
      "frame-ancestors 'self'",
      "report-uri /api/csp-report",
    ].join("; "),
  },
  // Isolate the browsing context from cross-origin windows it opens/opens it.
  { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
];

const nextConfig: NextConfig = {
  // Don't advertise the framework/version in a response header.
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
