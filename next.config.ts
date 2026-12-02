import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [{ protocol: "https", hostname: "talentosinfronteras.fundacioncolombiaincluyente.org" }],
  },
  // react-pdf se carga tal cual en el servidor, sin empaquetarse (PDF del plan de trabajo)
  serverExternalPackages: ["@react-pdf/renderer"],
  // incluye la fuente y los logos de /assets en el despliegue de Vercel
  outputFileTracingIncludes: {
    "/api/pdf/plan": ["./assets/**/*"],
  },
};

export default nextConfig;
