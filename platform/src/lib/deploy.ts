import { createHash } from "node:crypto";
import ssh2 from "ssh2";

const { Client, utils } = ssh2;

/** Generate the agency's publishing key pair (OpenSSH format). */
export function generateDeployKey(comment: string) {
  const k = utils.generateKeyPairSync("ed25519", { comment });
  return { privateKey: k.private, publicKey: k.public };
}

export const HOSTNAME = /^(?=.{1,253}$)(?!-)([a-z0-9-]{1,63}(?<!-)\.)+[a-z]{2,63}$/i;

/** Free test hostname that resolves to the server's IP, so Caddy can still get a real HTTPS certificate. */
export const testDomain = (siteId: string, ip: string) => `${siteId.slice(0, 8)}.${ip.replaceAll(".", "-")}.sslip.io`;

export function caddyBlock(domain: string, root: string) {
  if (!HOSTNAME.test(domain)) throw new Error(`Invalid domain: ${domain}`);
  return `${domain} {
\troot * ${root}
\tencode zstd gzip
\tfile_server
\theader {
\t\tStrict-Transport-Security "max-age=31536000"
\t\tX-Content-Type-Options "nosniff"
\t\tReferrer-Policy "strict-origin-when-cross-origin"
\t\tX-Frame-Options "SAMEORIGIN"
\t}
}
`;
}

type Target = { host: string; privateKey: string; fingerprint: string | null };

/**
 * Upload a site's files and its Caddy config, then reload Caddy.
 * The server's SSH host key is pinned on first use; a changed key aborts the publish.
 * Returns the host key fingerprint so the caller can store it.
 */
export function publishFiles(t: Target, siteId: string, domain: string, files: Record<string, string | Buffer>, log: (s: string) => void) {
  if (!/^[0-9a-f-]{36}$/.test(siteId)) throw new Error("Invalid site id");
  const root = `/srv/sites/${siteId}`;
  return new Promise<string>((resolve, reject) => {
    const conn = new Client();
    let seen = "";
    const fail = (e: unknown) => { conn.end(); reject(e instanceof Error ? e : new Error(String(e))); };
    conn
      .on("ready", () => {
        log(`Connected to ${t.host}`);
        conn.sftp(async (err, sftp) => {
          if (err) return fail(err);
          const p = <T,>(fn: (cb: (e: Error | null | undefined, r?: T) => void) => void) =>
            new Promise<T | undefined>((res, rej) => fn((e, r) => (e ? rej(e) : res(r))));
          try {
            await p((cb) => sftp.mkdir(root, (e) => cb(e && (e as { code?: number }).code !== 4 ? e : null))).catch(() => {});
            for (const [name, body] of Object.entries(files)) {
              if (name.includes("..") || name.startsWith("/") || !/^[\w./-]+$/.test(name)) throw new Error(`Bad file name ${name}`);
              const sub = name.includes("/") ? name.slice(0, name.lastIndexOf("/")) : "";
              if (sub) await p((cb) => sftp.mkdir(`${root}/${sub}`, () => cb(null)));
              await p((cb) => sftp.writeFile(`${root}/${name}`, body, cb));
              log(`Uploaded ${name} (${Buffer.byteLength(body)} bytes)`);
            }
            await p((cb) => sftp.writeFile(`/etc/caddy/sites/${siteId}.caddy`, caddyBlock(domain, root), cb));
            log(`Web server configured for https://${domain}`);
          } catch (e) { return fail(e); }
          conn.exec("sudo /usr/bin/systemctl reload caddy", (e, stream) => {
            if (e) return fail(e);
            let out = "";
            stream.on("data", (d: Buffer) => (out += d)).stderr.on("data", (d: Buffer) => (out += d));
            stream.on("close", (code: number) => {
              conn.end();
              if (code !== 0) return reject(new Error(`Web server reload failed: ${out.trim()}`));
              log("Web server reloaded");
              resolve(seen);
            });
          });
        });
      })
      .on("error", fail)
      .connect({
        host: t.host, port: 22, username: "deploy", privateKey: t.privateKey, readyTimeout: 20000,
        hostVerifier: (key: Buffer) => {
          seen = "SHA256:" + createHash("sha256").update(key).digest("base64").replace(/=+$/, "");
          return !t.fingerprint || t.fingerprint === seen;
        },
      });
  });
}
