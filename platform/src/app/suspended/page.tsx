import { getT } from "@/lib/i18n-server";

export default async function Suspended() {
  const t = await getT();
  return (
    <div className="center"><div className="panel">
      <h1>{t("status.paused")}</h1>
      <p className="hint" style={{ margin: "10px 0 18px" }}>{t("error.suspended")}</p>
      <form action="/logout" method="post"><button className="btn">{t("nav.logout")}</button></form>
    </div></div>
  );
}
