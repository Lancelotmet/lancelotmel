import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  outputFileTracingIncludes: {'/api/academy/support/media/*': ['./content/support/media/**/*']},
  turbopack: {
    root: process.cwd()
  }
};

export default nextConfig;
