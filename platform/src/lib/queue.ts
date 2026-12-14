import { Queue } from "bullmq";

export const QUEUE = "publish";
export type PublishJob = { deploymentId: string };

export const redisConnection = () => {
  const u = new URL(process.env.REDIS_URL ?? "redis://localhost:6379");
  return { host: u.hostname, port: Number(u.port || 6379), password: u.password || undefined, maxRetriesPerRequest: null };
};

const g = globalThis as unknown as { __q?: Queue<PublishJob> };
export function publishQueue() {
  return (g.__q ??= new Queue<PublishJob>(QUEUE, { connection: redisConnection() }));
}

export const STUDIO_QUEUE = "studio";
export type StudioJob = { campaignId: string };
const gs = globalThis as unknown as { __sq?: Queue<StudioJob> };
export function studioQueue() {
  return (gs.__sq ??= new Queue<StudioJob>(STUDIO_QUEUE, { connection: redisConnection() }));
}
