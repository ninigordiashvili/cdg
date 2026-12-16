import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  serverExternalPackages: ['@libsql/client'],
  compiler: {
    styledComponents: true,
  },
};

export default nextConfig;
