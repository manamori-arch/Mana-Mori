import { NextResponse } from "next/server";
import { requireUser } from "@/lib/api/session-user";
import { jsonError } from "@/lib/api/errors";

export async function GET() {
  const user = await requireUser();
  if (!user) return jsonError(401, "Unauthorized");
  return NextResponse.json({ user });
}
