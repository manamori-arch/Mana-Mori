import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/api/session-user";
import { jsonError } from "@/lib/api/errors";
import { getDb } from "@/lib/db/client";
import { speakers, userProfiles } from "@/lib/db/schema";
import { buildConnectionInsights } from "@/lib/connection-engine";
import { generateQuestions } from "@/lib/questions";
import type { CrustEducation, CrustEmployer, SpeakerCandidate } from "@/lib/types/speaker";

const Body = z.object({
  speakerId: z.string().uuid(),
});

function rowToCandidate(row: typeof speakers.$inferSelect): SpeakerCandidate {
  const skills = JSON.parse(row.skillsJson) as string[];
  const employer = JSON.parse(row.employerJson) as CrustEmployer[];
  const education = JSON.parse(row.educationJson) as CrustEducation[];
  const recentTopics = JSON.parse(row.recentTopicsJson) as string[];
  const raw = JSON.parse(row.rawProfileJson) as Record<string, unknown>;
  return {
    id: row.id,
    name: row.name,
    headline: row.headline,
    currentCompany: row.currentCompany,
    currentTitle: row.currentTitle,
    location: row.location,
    linkedinUrl: row.linkedinUrl,
    linkedinUrn: row.linkedinUrn,
    summary: row.summary,
    skills: Array.isArray(skills) ? skills : [],
    employer: Array.isArray(employer) ? employer : [],
    education: Array.isArray(education) ? education : [],
    twitterHandle: row.twitterHandle,
    recentTopics: Array.isArray(recentTopics) ? recentTopics : [],
    profilePictureUrl: null,
    raw,
  };
}

export async function POST(req: NextRequest) {
  const user = await requireUser();
  if (!user) return jsonError(401, "Unauthorized");

  let body: z.infer<typeof Body>;
  try {
    body = Body.parse(await req.json());
  } catch {
    return jsonError(400, "Invalid JSON body");
  }

  const db = getDb();
  const [sp] = await db
    .select()
    .from(speakers)
    .where(eq(speakers.id, body.speakerId))
    .limit(1);
  if (!sp || sp.userId !== user.id) {
    return jsonError(404, "Speaker not found");
  }

  const [profile] = await db
    .select()
    .from(userProfiles)
    .where(eq(userProfiles.userId, user.id))
    .limit(1);
  if (!profile) {
    return jsonError(400, "Complete your profile first");
  }

  let interests: string[] = [];
  try {
    interests = JSON.parse(profile.interests) as string[];
    if (!Array.isArray(interests)) interests = [];
  } catch {
    interests = [];
  }

  const speaker = rowToCandidate(sp);
  const userCtx = {
    interests,
    background: profile.background,
    goals: profile.goals,
  };

  const insights = buildConnectionInsights(userCtx, speaker);
  const questions = await generateQuestions({
    user: userCtx,
    speaker,
    insights,
  });

  return NextResponse.json({
    speaker: {
      id: speaker.id,
      name: speaker.name,
      headline: speaker.headline,
      company: speaker.currentCompany,
      title: speaker.currentTitle,
    },
    insights,
    questions,
  });
}
