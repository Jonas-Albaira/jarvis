/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['@jarvis/shared'],
  distDir: 'tmp/jarvis-next',
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'img.clerk.com' },
      { protocol: 'https', hostname: 'images.clerk.dev' },
    ],
  },
}

export default nextConfig
