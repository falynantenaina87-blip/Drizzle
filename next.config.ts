import type { NextConfig } from "next";

const isCapacitorBuild = process.env.CAPACITOR_BUILD === "true";

const nextConfig: NextConfig = {
  output: isCapacitorBuild ? "export" : "standalone",
  ...(isCapacitorBuild ? { images: { unoptimized: true } } : {}),
};

export default nextConfig;
