import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Só a marca passa por `next/image`, e já é pequena: na Cloudflare o
  // redimensionamento seria um serviço cobrado à parte (ADR-034).
  images: { unoptimized: true },
};

export default nextConfig;
