import { readFile } from "node:fs/promises";
import path from "node:path";
import { and, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { currentUser } from "@/lib/auth";
import { storageDir } from "@/lib/storage";

/** Serves a rendered campaign file to the agency that owns it, or to the client it was made for. */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const u = await currentUser();
  if (!u || !/^[0-9a-f-]{36}$/.test(id)) return new Response("Not found", { status: 404 });
  const [row] = await db.select({ a: schema.assets, clientId: schema.campaigns.clientId }).from(schema.assets)
    .innerJoin(schema.campaigns, eq(schema.campaigns.id, schema.assets.campaignId))
    .where(and(eq(schema.assets.id, id), u.role === "client" ? eq(schema.campaigns.clientId, u.clientId ?? "") : eq(schema.assets.agencyId, u.agencyId ?? "")));
  if (!row) return new Response("Not found", { status: 404 });
  const root = storageDir(), file = path.resolve(root, row.a.path);
  if (!file.startsWith(root + path.sep)) return new Response("Not found", { status: 404 });
  const body = await readFile(file).catch(() => null);
  if (!body) return new Response("Not found", { status: 404 });
  const download = new URL(req.url).searchParams.has("download");
  const name = path.basename(file);
  return new Response(new Uint8Array(body), {
    headers: {
      "Content-Type": row.a.mime, "Content-Length": String(body.length), "Cache-Control": "private, max-age=3600",
      "X-Content-Type-Options": "nosniff",
      ...(download ? { "Content-Disposition": `attachment; filename="${name}"` } : {}),
    },
  });
}
