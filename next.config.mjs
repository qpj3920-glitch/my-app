/** @type {import('next').NextConfig} */
const nextConfig = {
  allowedDevOrigins: ["127.0.0.1", "*.vercel.run", "*.p4.mlaiworld.com"],
  reactStrictMode: true,
  experimental: {
    optimizePackageImports: ["@react-three/drei"],
  },
};

export default nextConfig;
