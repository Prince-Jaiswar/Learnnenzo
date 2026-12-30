import type { NextConfig } from "next";

const nextConfig: NextConfig = {

  allowedDevOrigins: ["labored-lifter-cherub.ngrok-free.dev"],

  serverExternalPackages: ["pdf-parse", "@napi-rs/canvas"],

  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;