/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      // Uploaded covers. Uploadthing has moved its file host twice.
      { protocol: "https", hostname: "uploadthing.com" },
      { protocol: "https", hostname: "utfs.io" },
      { protocol: "https", hostname: "*.ufs.sh" },
      // Covers used by prisma/seed.ts
      { protocol: "https", hostname: "s4.anilist.co" },
    ],
  },
};

module.exports = nextConfig;
