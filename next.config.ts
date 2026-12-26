import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Demo to'liq statik: istalgan hostingga qo'yiladi. 2-bosqichda server kerak bo'lganda bu qator olinadi.
  output: "export",
  // GitHub Pages saytni /repo-nomi/ ostida ochadi. Oddiy hostingda bo'sh qoladi.
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || undefined,
  trailingSlash: true,
  images: { unoptimized: true },
  turbopack: {
    root: __dirname,
    rules: { "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" } },
  },
};

export default nextConfig;
