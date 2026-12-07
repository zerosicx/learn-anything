import type { NextConfig } from "next";

const isGitHubPages = process.env.DEPLOY_TARGET === "github-pages";
const repo = "learn-anything";

const nextConfig: NextConfig = {
  output: "export",
  basePath: isGitHubPages ? `/${repo}` : "",
  assetPrefix: isGitHubPages ? `/${repo}/` : "",
  images: { unoptimized: true },
  trailingSlash: true,
  env: {
    NEXT_PUBLIC_BASE_PATH: isGitHubPages ? `/${repo}` : "",
    // Origin that absolute metadata URLs (e.g. og:image) resolve against.
    NEXT_PUBLIC_SITE_ORIGIN: isGitHubPages
      ? "https://zerosicx.github.io"
      : "http://localhost:3000",
  },
};

export default nextConfig;
