import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/api/session-user";
import { jsonError } from "@/lib/api/errors";
import { fetchRecentTopicsFromSocialPosts } from "@/lib/crustdata";

const Body = z.object({
  linkedinUrl: z.string().url().max(2048),
});

/** Crust social posts can take 30–60s; allow long enough on supported hosts. */
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  const user = await requireUser();
  if (!user) return jsonError(401, "Unauthorized");

  let body: z.infer<typeof Body>;
  try {
    body = Body.parse(await req.json());
  } catch {
    return jsonError(400, "Invalid JSON body");
  }

  const parsedTimeout = Number(process.env.CRUSTDATA_SOCIAL_TIMEOUT_MS);
  const defaultTimeout = process.env.VERCEL === "1" ? 9_000 : 55_000;
  const timeoutMs = Math.min(
    Math.max(
      Number.isFinite(parsedTimeout) && parsedTimeout > 0 ? parsedTimeout : defaultTimeout,
      5000,
    ),
    120_000,
  );
  const ac = new AbortController();
  const t = setTimeout(() => ac.abort(), timeoutMs);

  let recentTopics: string[] = [];
  try {
    recentTopics = await fetchRecentTopicsFromSocialPosts(body.linkedinUrl, ac.signal);
  } catch (e) {
    if ((e as Error)?.name === "AbortError") {
      return NextResponse.json({ recentTopics: [] as string[], timedOut: true });
    }
    console.error("speaker enrich error", e);
    return NextResponse.json({ recentTopics: [] });
  } finally {
    clearTimeout(t);
  }

  return NextResponse.json({ recentTopics, timedOut: false });
}
