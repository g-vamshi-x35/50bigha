import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Only optimise our own site photos, brand files and owner-uploaded photos.
    localPatterns: [
      { pathname: "/images/**", search: "" },
      { pathname: "/brand/**", search: "" },
      { pathname: "/api/uploads/**", search: "" },
    ],
    qualities: [70, 75],
  },
};

export default nextConfig;
