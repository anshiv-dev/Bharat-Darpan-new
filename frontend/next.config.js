/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'images.unsplash.com' },
      { protocol: 'https', hostname: 'images.indianexpress.com' },
      { protocol: 'https', hostname: 'encrypted-tbn0.gstatic.com' },
      { protocol: 'https', hostname: 'upload.wikimedia.org' },
      { protocol: 'https', hostname: 'cdn.britannica.com' },
      { protocol: 'https', hostname: 'images.squarespace-cdn.com' },
      { protocol: 'https', hostname: 'hblimg.mmtcdn.com' },
      { protocol: 'https', hostname: 'chalotravellers.com' },
      { protocol: 'https', hostname: 'www.tourmyindia.com' },
      { protocol: 'https', hostname: 'indiaeasytrip.com' },
      { protocol: 'https', hostname: 'www.teriin.org' },
      { protocol: 'https', hostname: 'www.trailhikers.in' },
      { protocol: 'https', hostname: 'kashiyatra.in' },
      { protocol: 'https', hostname: 's7ap1.scene7.com' },
      { protocol: 'https', hostname: 'bangaloretourism.in' },
      { protocol: 'https', hostname: '7seasfly.com' },
    ],
  },
};

module.exports = nextConfig;
