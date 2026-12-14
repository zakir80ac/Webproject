/**
 * Background worker: publishes websites to Hetzner servers and renders Content Studio campaigns.
 * Run alongside the web app:  pnpm worker
 */
import { Worker } from "bullmq";
import { QUEUE, STUDIO_QUEUE, redisConnection, type PublishJob, type StudioJob } from "../src/lib/queue";
import { runDeployment } from "../src/lib/publish";
import { runCampaign } from "../src/lib/studio";
import { closeRenderer } from "../src/design/render";

const w = new Worker<PublishJob>(QUEUE, (job) => runDeployment(job.data.deploymentId), { connection: redisConnection(), concurrency: 4 });
w.on("ready", () => console.log("Publishing worker ready"));
w.on("failed", (job, err) => console.error("Publish job failed", job?.id, err));

// Rendering is CPU-heavy (headless Chromium + ffmpeg): one campaign at a time per worker.
const s = new Worker<StudioJob>(STUDIO_QUEUE, (job) => runCampaign(job.data.campaignId), { connection: redisConnection(), concurrency: 1 });
s.on("ready", () => console.log("Studio worker ready"));
s.on("failed", (job, err) => console.error("Studio job failed", job?.id, err));

for (const sig of ["SIGINT", "SIGTERM"] as const) process.on(sig, async () => { await Promise.all([w.close(), s.close(), closeRenderer()]); process.exit(0); });
