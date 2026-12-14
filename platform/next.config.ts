import type { NextConfig } from "next";

const config: NextConfig = {
  serverExternalPackages: ["pg", "ssh2", "bullmq", "ioredis", "bcryptjs"],
};

export default config;
