import { cache } from "react";
import { db, schema } from "@/db";
import { eq } from "drizzle-orm";

export const getSettings = cache(async () => {
  const [s] = await db.select().from(schema.platformSettings).where(eq(schema.platformSettings.id, 1));
  return s ?? null;
});
