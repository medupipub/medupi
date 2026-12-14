import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'cdn.sanity.io',
        port: '',
      },
    ],
  },
  // "Notes" was renamed to "tsupa": send old links to the new address
  async redirects() {
    return [
      { source: '/notes', destination: '/tsupa', permanent: true },
      { source: '/notes/:note', destination: '/tsupa/:note', permanent: true },
    ];
  },
  
  // Process the react-pdf package
  transpilePackages: ['react-pdf'],

  // We are removing the 'experimental.turbo' section to fix the TS error
  
  webpack: (config) => {
    config.resolve.alias.canvas = false;
    config.resolve.alias.encoding = false;
    return config;
  },
};

export default nextConfig;