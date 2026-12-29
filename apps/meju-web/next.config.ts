import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@tekindar/styles", "@meju/i18n", "@meju/recipes"],
};

export default nextConfig;
