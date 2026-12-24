import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  outputFileTracingRoot: process.cwd(),
  experimental: {
    useTypeScriptCli: false,
  },
  webpack: (config) => {
    config.module.rules.push({
      test: /\.(mp3|mp4|webm|wav|ogg)$/i,
      type: 'asset/resource',
    });
    return config;
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'absa-site.pages.dev',
      },
    ],
  },
};

module.exports = nextConfig;
