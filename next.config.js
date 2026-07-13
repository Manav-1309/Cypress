/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverActions: true,
  },
  images: {
    domains: ['ndxqckpmzfepkpkgjawo.supabase.co'],
  },
};

module.exports = nextConfig;
