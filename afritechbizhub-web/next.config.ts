import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    dangerouslyAllowSVG: true,
    contentDispositionType: "attachment",
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "http",
        hostname: "localhost",
        port: "8056",
      },
      {
        protocol: "http",
        hostname: "127.0.0.1",
        port: "8056",
      },
      {
        protocol: "https",
        hostname: "api.afritechbizhub.com",
      },
    ],
  },
};

export default nextConfig;
