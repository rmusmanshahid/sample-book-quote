import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Stop `next dev` writing AGENTS.md: CLAUDE.md holds the agent instructions.
  agentRules: false,
  experimental: {
    agentUpgrade: false,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
