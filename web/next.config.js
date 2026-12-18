/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: 'http://10.42.42.1:8000/api/v1/:path*',
      },
    ];
  },
};

export default nextConfig;
