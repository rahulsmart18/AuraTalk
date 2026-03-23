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
};

export default nextConfig;
