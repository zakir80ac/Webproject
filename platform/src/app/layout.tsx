import type { Metadata } from "next";
import "./globals.css";
import { dir } from "@/i18n";
import { getLocale } from "@/lib/i18n-server";
import { getSettings } from "@/lib/settings";

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings().catch(() => null);
  return { title: s?.name ?? "PresenceOS" };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale().catch(() => "en");
  return (
    <html lang={locale} dir={dir(locale)}>
      <body>{children}</body>
    </html>
  );
}
