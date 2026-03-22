import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/api/session-user";
import { jsonError } from "@/lib/api/errors";
import { searchPeopleCrustdata } from "@/lib/crustdata";

const Body = z.object({
  name: z.string().min(2).max(120),
  company: z.string().max(120).optional(),
  title: z.string().max(120).optional(),
});

export async function POST(req: NextRequest) {
  const user = await requireUser();
  if (!user) return jsonError(401, "Unauthorized");

  let body: z.infer<typeof Body>;
  try {
    body = Body.parse(await req.json());
  } catch {
    return jsonError(400, "Invalid JSON body");
  }

  const { candidates, source } = await searchPeopleCrustdata({
    name: body.name,
    company: body.company,
    title: body.title,
  });

  return NextResponse.json({ candidates, source });
}
