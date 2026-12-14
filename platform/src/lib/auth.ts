import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { and, eq, gt } from "drizzle-orm";
import { db, schema } from "@/db";
import { sha256, token } from "./crypto";

const COOKIE = "pos_session";
const DAYS = 30;

export type Role = (typeof schema.roleEnum.enumValues)[number];
export type User = typeof schema.users.$inferSelect;

export const hashPassword = (p: string) => bcrypt.hash(p, 12);
export const checkPassword = (p: string, h: string) => bcrypt.compare(p, h);

export async function startSession(userId: string) {
  const raw = token();
  const expiresAt = new Date(Date.now() + DAYS * 864e5);
  await db.insert(schema.sessions).values({ id: sha256(raw), userId, expiresAt });
  (await cookies()).set(COOKIE, raw, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });
}

export async function endSession() {
  const jar = await cookies();
  const raw = jar.get(COOKIE)?.value;
  if (raw) await db.delete(schema.sessions).where(eq(schema.sessions.id, sha256(raw)));
  jar.delete(COOKIE);
}

export const currentUser = cache(async (): Promise<User | null> => {
  const raw = (await cookies()).get(COOKIE)?.value;
  if (!raw) return null;
  const [row] = await db
    .select({ user: schema.users })
    .from(schema.sessions)
    .innerJoin(schema.users, eq(schema.users.id, schema.sessions.userId))
    .where(and(eq(schema.sessions.id, sha256(raw)), gt(schema.sessions.expiresAt, new Date())));
  return row?.user ?? null;
});

/** Use at the top of every protected page and server action. */
export async function requireUser(...roles: Role[]): Promise<User> {
  const u = await currentUser();
  if (!u) redirect("/login");
  if (roles.length && !roles.includes(u.role)) redirect(homeFor(u.role));
  return u;
}

/** Agency staff and owners; returns the user with a guaranteed agencyId. */
export async function requireAgency(ownerOnly = false) {
  const u = await requireUser(...(ownerOnly ? (["agency_owner"] as Role[]) : (["agency_owner", "agency_staff"] as Role[])));
  if (!u.agencyId) redirect("/login");
  const [a] = await db.select({ active: schema.agencies.active }).from(schema.agencies).where(eq(schema.agencies.id, u.agencyId));
  if (!a?.active) redirect("/suspended");
  return u as User & { agencyId: string };
}

export function homeFor(role: Role) {
  return role === "platform_admin" ? "/admin" : role === "client" ? "/portal" : "/agency";
}

export async function audit(agencyId: string | null, userId: string | null, action: string, detail = "") {
  await db.insert(schema.auditLog).values({ agencyId, userId, action, detail });
}
