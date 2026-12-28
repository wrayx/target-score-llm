import type { NextConfig } from "next";

// A static export: `npm run build` writes the whole site to out/, and any file host can serve it.
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
