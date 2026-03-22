import { eq } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import { users } from "@/lib/db/schema";
import { getSessionFromCookies } from "@/lib/auth/session";

export async function requireUser() {
  const session = await getSessionFromCookies();
  if (!session) return null;
  const db = getDb();
  const [row] = await db.select().from(users).where(eq(users.id, session.sub)).limit(1);
  if (!row) return null;
  return { id: row.id, email: row.email };
}
