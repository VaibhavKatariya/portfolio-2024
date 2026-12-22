/** @type {import('next').NextConfig} */

const nextConfig = {
  trailingSlash: false,
  images: {
    unoptimized: true,
  },
  experimental: {
    agentUpgrade: "security",
  },
};

export default nextConfig;