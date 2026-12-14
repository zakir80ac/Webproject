/** Format an amount stored in minor units (cents) for a currency and language. */
export function money(minor: number, currency: string, locale: string): string {
  const digits = new Intl.NumberFormat(locale, { style: "currency", currency }).resolvedOptions().maximumFractionDigits ?? 2;
  return new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: minor % 10 ** digits ? digits : 0 }).format(minor / 10 ** digits);
}

/** Convert a typed major-unit amount ("449.50") to minor units for the currency. */
export function toMinor(major: string | number, currency: string): number {
  const digits = new Intl.NumberFormat("en", { style: "currency", currency }).resolvedOptions().maximumFractionDigits ?? 2;
  const n = typeof major === "number" ? major : Number(String(major).replace(/[^0-9.-]/g, ""));
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.round(n * 10 ** digits);
}

export function fromMinor(minor: number, currency: string): number {
  const digits = new Intl.NumberFormat("en", { style: "currency", currency }).resolvedOptions().maximumFractionDigits ?? 2;
  return minor / 10 ** digits;
}

export const number = (n: number, locale: string) => new Intl.NumberFormat(locale).format(n);
export const date = (d: Date | string | null | undefined, locale: string) =>
  d ? new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(new Date(d)) : "—";

export function currencies(): string[] {
  try {
    return Intl.supportedValuesOf("currency");
  } catch {
    return ["EUR", "USD", "GBP", "AED", "SAR", "CHF", "INR"];
  }
}

export const slugify = (s: string) =>
  s.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 48) || "agency";
