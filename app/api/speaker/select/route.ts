import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/api/session-user";
import { jsonError } from "@/lib/api/errors";
import { getDb } from "@/lib/db/client";
import { speakers } from "@/lib/db/schema";
import { parseStoredCandidate } from "@/lib/validation/candidate";

const Body = z.object({
  candidate: z.record(z.unknown()),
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

  const candidate = parseStoredCandidate(body.candidate);
  if (!candidate) {
    return jsonError(400, "Invalid candidate payload");
  }

  const db = getDb();
  const [row] = await db
    .insert(speakers)
    .values({
      userId: user.id,
      name: candidate.name,
      headline: candidate.headline,
      currentCompany: candidate.currentCompany,
      currentTitle: candidate.currentTitle,
      location: candidate.location,
      linkedinUrl: candidate.linkedinUrl,
      linkedinUrn: candidate.linkedinUrn,
      summary: candidate.summary,
      skillsJson: JSON.stringify(candidate.skills),
      employerJson: JSON.stringify(candidate.employer),
      educationJson: JSON.stringify(candidate.education),
      twitterHandle: candidate.twitterHandle,
      recentTopicsJson: JSON.stringify(candidate.recentTopics),
      rawProfileJson: JSON.stringify(candidate.raw),
    })
    .returning({ id: speakers.id });

  return NextResponse.json({ speakerId: row.id });
}
