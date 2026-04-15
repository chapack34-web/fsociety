/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  output: "standalone",
  transpilePackages: ["@tensorflow/tfjs", "@tensorflow-models/coco-ssd"]
};

module.exports = nextConfig;
