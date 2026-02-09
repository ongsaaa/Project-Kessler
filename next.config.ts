import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheMaxMemorySize: 32 * 1024 * 1024,
  onDemandEntries: {
    maxInactiveAge: 15_000,
    pagesBufferLength: 2,
  },
  experimental: {
    cpus: 2,
    memoryBasedWorkersCount: true,
    webpackMemoryOptimizations: true,
    parallelServerCompiles: false,
    parallelServerBuildTraces: false,
  },
  turbopack: {
    root: process.cwd(),
  },
};

export default nextConfig;
