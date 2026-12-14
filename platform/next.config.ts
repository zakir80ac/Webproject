import type { NextConfig } from "next";

const config: NextConfig = {
  serverExternalPackages: ["pg", "ssh2", "bullmq", "ioredis", "bcryptjs", "playwright-core", "@anthropic-ai/sdk"],
};

export default config;
