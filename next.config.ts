import type { NextConfig } from "next";
import withPWAInit from "next-pwa";

const isDev = process.env.NODE_ENV === "development";
const isElectron = process.env.ELECTRON === "true";

const withPWA = withPWAInit({
  dest: "public",
  register: false,
  skipWaiting: false,

  // 🚨 CRITICAL FIX
  disable: isDev || isElectron,
});

const nextConfig: NextConfig = {
  reactStrictMode: true,

  output: "standalone",

  eslint: {
    ignoreDuringBuilds: true,
  },

  typescript: {
    ignoreBuildErrors: true,
  },

  outputFileTracingRoot: __dirname,
};

export default withPWA(nextConfig);
