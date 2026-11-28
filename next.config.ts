// import type { NextConfig } from "next";

// const nextConfig: NextConfig = {
//   /* config options here */
//   images: {
//     remotePatterns: [
//       {
//         protocol: "https",
//         hostname: "res.cloudinary.com",
//       },
//       {
//         protocol: "https",
//         hostname: "lh3.googleusercontent.com",
//       },

//       {
//         protocol: "https",
//         hostname: "www.dd.com",
//       },
//     ],
//   },

//   reactStrictMode: true,
// };

// export default nextConfig;

import path from "path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  outputFileTracingRoot: path.join(__dirname, "../"),
  turbopack: {
    root: path.join(__dirname, "../"),
  },
};

export default nextConfig;