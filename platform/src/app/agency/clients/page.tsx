import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireAgency } from "@/lib/auth";
import { getAgency } from "@/lib/tenant";
import { getLocale, getT } from "@/lib/i18n-server";
import { getSettings } from "@/lib/settings";
import { money, date } from "@/lib/format";
import Shell from "@/components/Shell";
import { Card, Status } from "@/components/ui";
import ActionForm from "@/components/ActionForm";
import ClientFields from "@/components/ClientFields";
import { createClient } from "../actions";

export default async function ClientsPage() {
  const u = await requireAgency();
  const [a, t, locale, s] = [await getAgency(u.agencyId), await getT(), await getLocale(), await getSettings()];
  const rows = await db.select().from(schema.clients).where(eq(schema.clients.agencyId, u.agencyId)).orderBy(desc(schema.clients.createdAt));
  return (
    <Shell user={u} active="/agency/clients">
      <div className="top"><h1>{t("clients.title")}</h1></div>
      <div className="grid">
        <Card title={t("clients.title")} span={8}>
          {rows.length ? (
            <div className="scroll"><table>
              <thead><tr><th>{t("common.name")}</th><th>{t("clients.industry")}</th><th>{t("clients.package")}</th><th className="num">{t("clients.fee")}</th><th>{t("common.status")}</th><th>{t("common.created")}</th></tr></thead>
              <tbody>{rows.map((c) => (
                <tr key={c.id}>
                  <td><Link href={`/agency/clients/${c.id}`}>{c.name}</Link></td>
                  <td>{t(`industry.${c.industry}`)}</td><td>{t(`package.${c.package}`)}</td>
                  <td className="num">{money(c.monthlyFee, a.currency, locale)}</td>
                  <td><Status value={c.status} label={t(`status.${c.status}`)} /></td><td>{date(c.createdAt, locale)}</td>
                </tr>
              ))}</tbody>
            </table></div>
          ) : <p className="hint">{t("common.none")}</p>}
        </Card>
        <Card title={t("clients.new")} span={4}>
          <ActionForm action={createClient} submit={t("common.create")}>
            <ClientFields t={t} currency={a.currency} c={{ locale: a.locale }} locales={s?.locales ?? ["en"]} />
          </ActionForm>
        </Card>
      </div>
    </Shell>
  );
}
