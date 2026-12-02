import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [{ protocol: "https", hostname: "talentosinfronteras.fundacioncolombiaincluyente.org" }],
  },
};

export default nextConfig;
