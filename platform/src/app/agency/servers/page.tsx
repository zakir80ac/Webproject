import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireAgency } from "@/lib/auth";
import { getAgency } from "@/lib/tenant";
import { getLocale, getT } from "@/lib/i18n-server";
import { decrypt } from "@/lib/crypto";
import { hetzner } from "@/lib/hetzner";
import { date } from "@/lib/format";
import Shell from "@/components/Shell";
import { Card, Status } from "@/components/ui";
import ActionForm from "@/components/ActionForm";
import { createServer, saveHetznerToken, syncServers } from "../actions";

async function options(tokenEnc: string | null) {
  if (!tokenEnc) return null;
  try {
    const api = hetzner(decrypt(tokenEnc));
    const [locations, types] = await Promise.all([api.locations(), api.serverTypes()]);
    return { locations, types };
  } catch {
    return null;
  }
}

export default async function ServersPage() {
  const u = await requireAgency();
  const [a, t, locale] = [await getAgency(u.agencyId), await getT(), await getLocale()];
  const rows = await db.select().from(schema.servers).where(eq(schema.servers.agencyId, u.agencyId));
  const owner = u.role === "agency_owner";
  const opts = owner ? await options(a.hetznerTokenEnc) : null;
  return (
    <Shell user={u} active="/agency/servers">
      <div className="top"><h1>{t("servers.title")}</h1><Status value={a.hetznerTokenEnc ? "active" : "draft"} label={t(a.hetznerTokenEnc ? "servers.connected" : "servers.notConnected")} /></div>
      <div className="grid">
        <Card title={t("servers.title")} span={8}>
          {rows.length ? <div className="scroll"><table>
            <thead><tr><th>{t("common.name")}</th><th>{t("servers.location")}</th><th>{t("servers.type")}</th><th>{t("servers.ip")}</th><th>{t("common.status")}</th><th>{t("common.created")}</th></tr></thead>
            <tbody>{rows.map((s) => <tr key={s.id}><td>{s.name}</td><td>{s.location}</td><td>{s.serverType}</td><td>{s.ipv4 ?? "—"}</td><td><Status value={s.status} /></td><td>{date(s.createdAt, locale)}</td></tr>)}</tbody>
          </table></div> : <p className="hint">{t("common.none")}</p>}
          {a.hetznerTokenEnc && <form action={syncServers} style={{ marginTop: 12 }}><button className="btn">{t("servers.sync")}</button></form>}
        </Card>
        {owner && (
          <Card title={t("servers.hetzner")} sub={t("servers.tokenHint")} span={4}>
            <ActionForm action={saveHetznerToken} submit={t("servers.connect")} secondary={!!a.hetznerTokenEnc}>
              <label>{t("servers.token")}<input name="token" type="password" required autoComplete="off" placeholder={a.hetznerTokenEnc ? "••••••••" : ""} /></label>
            </ActionForm>
          </Card>
        )}
        {owner && opts && (
          <Card title={t("servers.new")} sub={t("servers.createHint")} span={12}>
            <ActionForm action={createServer} submit={t("servers.new")}>
              <div className="row">
                <label>{t("common.name")}<input name="name" required pattern="[a-z0-9][a-z0-9-]*" defaultValue={`${a.slug.slice(0, 40)}-web-${rows.length + 1}`} /></label>
                <label>{t("servers.location")}<select name="location">{opts.locations.map((l) => <option key={l.name} value={l.name}>{l.city} ({l.country}) · {l.name}</option>)}</select></label>
                <label>{t("servers.type")}<select name="serverType">{opts.types.map((s) => {
                  const price = s.prices[0]?.price_monthly.gross;
                  return <option key={s.name} value={s.name}>{s.name} · {s.cores} vCPU · {s.memory} GB · {s.disk} GB{price ? ` · €${Number(price).toFixed(2)}/mo` : ""}</option>;
                })}</select></label>
              </div>
            </ActionForm>
          </Card>
        )}
      </div>
    </Shell>
  );
}
