import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@meju/ui", "@meju/i18n", "@meju/recipes"],
};

export default nextConfig;
