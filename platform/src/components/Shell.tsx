import Link from "next/link";
import type { ReactNode } from "react";
import { getT } from "@/lib/i18n-server";
import { getSettings } from "@/lib/settings";
import type { User } from "@/lib/auth";
import type { MessageKey } from "@/i18n";
import LanguagePicker from "./LanguagePicker";

const NAV: Record<string, [string, MessageKey][]> = {
  platform_admin: [["/admin", "nav.agencies"], ["/admin/settings", "settings.platform"]],
  agency_owner: [["/agency", "nav.dashboard"], ["/agency/clients", "nav.clients"], ["/agency/sites", "nav.sites"], ["/agency/studio", "nav.studio"], ["/agency/servers", "nav.servers"], ["/agency/settings", "nav.settings"]],
  agency_staff: [["/agency", "nav.dashboard"], ["/agency/clients", "nav.clients"], ["/agency/sites", "nav.sites"], ["/agency/studio", "nav.studio"], ["/agency/servers", "nav.servers"]],
  client: [["/portal", "nav.portal"]],
};

export default async function Shell({ user, active, children }: { user: User; active: string; children: ReactNode }) {
  const t = await getT();
  const s = await getSettings();
  return (
    <div className="shell">
      <nav className="side" aria-label="Main">
        <div className="logo">
          <svg width="26" height="26" viewBox="0 0 28 28" aria-hidden="true"><rect width="28" height="28" rx="7" fill="#fff" /><circle cx="14" cy="14" r="6" fill="none" stroke="#0b5d63" strokeWidth="3" /><circle cx="14" cy="14" r="1.8" fill="#f47230" /></svg>
          {s?.name ?? "PresenceOS"}
        </div>
        {NAV[user.role].map(([href, key]) => (
          <Link key={href} href={href} aria-current={active === href ? "page" : undefined}>{t(key)}</Link>
        ))}
        <div className="who">
          {user.name}<br />{t(`role.${user.role}` as MessageKey)}
          <form action="/logout" method="post"><button>{t("nav.logout")}</button></form>
        </div>
      </nav>
      <main>
        <div style={{ display: "flex", justifyContent: "flex-end" }}><LanguagePicker /></div>
        {children}
      </main>
    </div>
  );
}
