import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/api/session-user";
import { jsonError } from "@/lib/api/errors";
import { getDb } from "@/lib/db/client";
import { userProfiles } from "@/lib/db/schema";

const PutBody = z.object({
  interests: z.array(z.string()).max(40),
  background: z.string().max(8000),
  goals: z.string().max(4000),
});

export async function GET() {
  const user = await requireUser();
  if (!user) return jsonError(401, "Unauthorized");

  const db = getDb();
  const [p] = await db
    .select()
    .from(userProfiles)
    .where(eq(userProfiles.userId, user.id))
    .limit(1);
  if (!p) {
    return jsonError(404, "Profile missing");
  }

  let interests: string[] = [];
  try {
    interests = JSON.parse(p.interests) as string[];
    if (!Array.isArray(interests)) interests = [];
  } catch {
    interests = [];
  }

  return NextResponse.json({
    interests,
    background: p.background,
    goals: p.goals,
  });
}

export async function PUT(req: NextRequest) {
  const user = await requireUser();
  if (!user) return jsonError(401, "Unauthorized");

  let body: z.infer<typeof PutBody>;
  try {
    body = PutBody.parse(await req.json());
  } catch {
    return jsonError(400, "Invalid JSON body");
  }

  const db = getDb();
  await db
    .update(userProfiles)
    .set({
      interests: JSON.stringify(body.interests.map((s) => s.trim()).filter(Boolean)),
      background: body.background,
      goals: body.goals,
      updatedAt: new Date(),
    })
    .where(eq(userProfiles.userId, user.id));

  return NextResponse.json({ ok: true });
}
