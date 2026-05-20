/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    domains: ['interiit-tech.com', 'localhost'],
    unoptimized: true,
  },
  // Output for AWS Amplify / EC2 / ECS deployment
  output: 'standalone',
};

module.exports = nextConfig;
