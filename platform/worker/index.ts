/**
 * Background worker: publishes websites to Hetzner servers.
 * Run alongside the web app:  pnpm worker
 */
import { Worker } from "bullmq";
import { QUEUE, redisConnection, type PublishJob } from "../src/lib/queue";
import { runDeployment } from "../src/lib/publish";

const w = new Worker<PublishJob>(QUEUE, (job) => runDeployment(job.data.deploymentId), {
  connection: redisConnection(),
  concurrency: 4,
});
w.on("ready", () => console.log("Publishing worker ready"));
w.on("failed", (job, err) => console.error("Job failed", job?.id, err));
