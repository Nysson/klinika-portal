import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Demo to'liq statik: istalgan hostingga qo'yiladi. 2-bosqichda server kerak bo'lganda bu qator olinadi.
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  turbopack: {
    root: __dirname,
    rules: { "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" } },
  },
};

export default nextConfig;
