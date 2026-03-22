import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      { source: "/speaker/search", destination: "/api/speaker/search" },
      { source: "/speaker/select", destination: "/api/speaker/select" },
      { source: "/generate-questions", destination: "/api/generate-questions" },
      { source: "/speaker/enrich", destination: "/api/speaker/enrich" },
    ];
  },
};

export default nextConfig;
