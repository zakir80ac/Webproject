/**
 * Headless rendering: HTML → PNG (posts) and HTML → MP4 (reels, via ffmpeg).
 * Uses one shared Chromium; the worker process keeps it warm between jobs.
 */
import { spawn } from "node:child_process";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { chromium, type Browser, type Page } from "playwright-core";

let browser: Promise<Browser> | null = null;

function getBrowser() {
  if (!browser) {
    const executablePath = process.env.CHROMIUM_PATH || undefined;
    browser = chromium.launch({ executablePath, args: ["--font-render-hinting=none", "--disable-lcd-text"] });
    browser.catch(() => { browser = null; });
  }
  return browser;
}

export async function closeRenderer() {
  if (browser) { const b = await browser; browser = null; await b.close(); }
}

async function openPage(html: string, w: number, h: number, scale = 1): Promise<Page> {
  const b = await getBrowser();
  const page = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: scale });
  // Generated designs are self-contained: block every network request.
  await page.route("**/*", (r) => (r.request().url().startsWith("data:") ? r.continue() : r.abort()));
  await page.setContent(html, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  return page;
}

/** Render a design to PNG. */
export async function renderPng(html: string, w: number, h: number): Promise<Buffer> {
  const page = await openPage(html, w, h);
  try {
    await page.waitForFunction(() => document.body.dataset.ready === "1", null, { timeout: 5000 }).catch(() => {});
    return await page.screenshot({ type: "png", clip: { x: 0, y: 0, width: w, height: h } });
  } finally {
    await page.close();
  }
}

/**
 * Render an animated design to MP4. The page must expose window.seek(seconds), which draws
 * the exact frame for that moment, so output is frame-perfect regardless of machine speed.
 */
export async function renderVideo(html: string, w: number, h: number, seconds: number, fps = 30, onProgress?: (p: number) => void): Promise<Buffer> {
  const page = await openPage(html, w, h);
  const frames = Math.round(seconds * fps);
  const dir = await mkdtemp(path.join(tmpdir(), "reel-"));
  const file = path.join(dir, "out.mp4");
  const ff = spawn(process.env.FFMPEG_PATH || "ffmpeg", [
    "-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(fps), "-c:v", "mjpeg", "-i", "-",
    "-c:v", "libx264", "-pix_fmt", "yuv420p", "-preset", "medium", "-crf", "18", "-profile:v", "high", "-movflags", "+faststart", file,
  ], { stdio: ["pipe", "pipe", "pipe"] });
  const err: Buffer[] = [];
  ff.stderr.on("data", (d) => err.push(d));
  const done = new Promise<void>((res, rej) => ff.on("close", (code) => (code === 0 ? res() : rej(new Error(`ffmpeg failed: ${Buffer.concat(err).toString().slice(0, 500)}`)))));
  try {
    for (let i = 0; i < frames; i++) {
      await page.evaluate((t) => (window as unknown as { seek: (t: number) => void }).seek(t), i / fps);
      const jpg = await page.screenshot({ type: "jpeg", quality: 92, clip: { x: 0, y: 0, width: w, height: h } });
      if (!ff.stdin.write(jpg)) await new Promise((r) => ff.stdin.once("drain", r));
      if (onProgress && i % fps === 0) onProgress(i / frames);
    }
    ff.stdin.end();
    await done;
    return await readFile(file);
  } finally {
    await page.close();
    if (ff.exitCode === null) ff.kill();
    await rm(dir, { recursive: true, force: true });
  }
}
