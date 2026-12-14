import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { decrypt } from "./crypto";
import { publishFiles, testDomain } from "./deploy";
import { renderSite, type Industry, type SiteContent } from "./templates";

/** Runs one publish: render the site, upload it to its Hetzner server, record the outcome. Used by the worker. */
export async function runDeployment(deploymentId: string, publish = publishFiles) {
  const lines: string[] = [];
  const log = (s: string) => lines.push(`${new Date().toISOString().slice(11, 19)} ${s}`);
  const save = (status: string, done = false) =>
    db.update(schema.deployments).set({ status, log: lines.join("\n"), ...(done ? { finishedAt: new Date() } : {}) })
      .where(eq(schema.deployments.id, deploymentId));

  const [d] = await db.select().from(schema.deployments).where(eq(schema.deployments.id, deploymentId));
  if (!d) return;
  const [site] = await db.select().from(schema.sites).where(eq(schema.sites.id, d.siteId));
  try {
    if (!site?.serverId) throw new Error("This website has no server. Create or choose a server first.");
    const [server] = await db.select().from(schema.servers).where(eq(schema.servers.id, site.serverId));
    const [agency] = await db.select().from(schema.agencies).where(eq(schema.agencies.id, site.agencyId));
    if (!server?.ipv4) throw new Error("The server has no IP address yet. Refresh servers and try again.");
    if (!agency?.sshPrivateKeyEnc) throw new Error("Agency publishing key missing. Reconnect Hetzner.");
    await save("running");
    const files = renderSite(site.template as Industry, site.content as SiteContent, site.locale);
    log(`Built ${Object.keys(files).length} files from the ${site.template} template`);
    const domain = site.domain || testDomain(site.id, server.ipv4);
    const fp = await publish({ host: server.ipv4, privateKey: decrypt(agency.sshPrivateKeyEnc), fingerprint: server.hostFingerprint }, site.id, domain, files, log);
    if (!server.hostFingerprint && fp) await db.update(schema.servers).set({ hostFingerprint: fp }).where(eq(schema.servers.id, server.id));
    log(`Live at https://${domain}`);
    await db.update(schema.sites).set({ status: "live", lastPublishedAt: new Date(), domain }).where(eq(schema.sites.id, site.id));
    await save("succeeded", true);
    await db.insert(schema.auditLog).values({ agencyId: site.agencyId, action: "site.published", detail: `${site.name} → ${domain}` });
  } catch (e) {
    log(`Failed: ${e instanceof Error ? e.message : String(e)}`);
    if (site) await db.update(schema.sites).set({ status: "failed" }).where(eq(schema.sites.id, site.id));
    await save("failed", true);
    if (site) await db.insert(schema.auditLog).values({ agencyId: site.agencyId, action: "site.publish_failed", detail: site.name });
  }
}
