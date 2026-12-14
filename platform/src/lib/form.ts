export type FormState = { error?: string; ok?: string; data?: Record<string, string> } | undefined;

export const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
export const email = (f: FormData, k = "email") => str(f, k).toLowerCase();
export const validEmail = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
