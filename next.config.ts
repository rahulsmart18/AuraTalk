import type { NextConfig } from "next";

const defaultAllowedDevOrigins = ["172.28.80.1"];
const allowedDevOriginsEnv = process.env.NEXT_ALLOWED_DEV_ORIGINS;

const allowedDevOrigins =
  allowedDevOriginsEnv
    ?.split(",")
    .map((s) => s.trim())
    .filter(Boolean) ?? defaultAllowedDevOrigins;

const nextConfig: NextConfig = {
  outputFileTracingRoot: process.cwd(),
  allowedDevOrigins,
  // Don't advertise the framework.
  poweredByHeader: false,
  compress: true,
  reactStrictMode: true,
  // Baseline security headers (middleware adds CSP/HSTS in production).
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
