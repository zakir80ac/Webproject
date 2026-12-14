import { and, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { currentUser } from "@/lib/auth";
import { renderSite, type Industry, type SiteContent } from "@/lib/templates";

/** Live preview of a site's current (unpublished) content. Agency users and the site's own client only. */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const u = await currentUser();
  if (!u || !/^[0-9a-f-]{36}$/.test(id)) return new Response("Not found", { status: 404 });
  const scope = u.role === "client" ? eq(schema.sites.clientId, u.clientId ?? "") : eq(schema.sites.agencyId, u.agencyId ?? "");
  const [site] = await db.select().from(schema.sites).where(and(eq(schema.sites.id, id), scope));
  if (!site) return new Response("Not found", { status: 404 });
  const files = renderSite(site.template as Industry, site.content as SiteContent, site.locale, { fonts: "inline" });
  const html = String(files["index.html"]).replace('<link rel="stylesheet" href="/style.css">', () => `<style>${files["style.css"]}</style>`);
  return new Response(html, {
    headers: { "Content-Type": "text/html; charset=utf-8", "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; img-src data:; font-src data:", "X-Robots-Tag": "noindex" },
  });
}
