import type { SpeakerCandidate } from "./types/speaker";

export type ConnectionInsights = {
  sharedThemes: string[];
  talkingPoints: string[];
  sharedInterestMatches: string[];
  industryOverlap: string[];
  relevantTopics: string[];
};

const STOP = new Set([
  "the",
  "and",
  "for",
  "with",
  "from",
  "that",
  "this",
  "have",
  "has",
  "was",
  "are",
  "been",
  "into",
  "their",
  "they",
  "your",
  "you",
  "our",
  "about",
  "what",
  "when",
  "where",
  "will",
  "would",
  "could",
  "should",
  "also",
  "just",
  "more",
  "than",
  "then",
  "some",
  "such",
  "over",
  "after",
  "before",
  "while",
  "being",
  "each",
  "other",
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9+#./\s-]/g, " ")
    .split(/\s+/)
    .map((w) => w.trim())
    .filter((w) => w.length > 2 && !STOP.has(w));
}

function unique(arr: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const x of arr) {
    const k = x.toLowerCase();
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(x);
  }
  return out;
}

export function buildConnectionInsights(
  user: { interests: string[]; background: string; goals: string },
  speaker: Pick<
    SpeakerCandidate,
    "skills" | "headline" | "summary" | "employer" | "recentTopics" | "currentCompany" | "currentTitle"
  >,
): ConnectionInsights {
  const userBlob = [
    ...user.interests,
    user.background,
    user.goals,
  ].join(" ");
  const userTokens = new Set(tokenize(userBlob));

  const employerText = speaker.employer
    .map((e) => [e.title, e.company_name, e.description].filter(Boolean).join(" "))
    .join(" ");
  const speakerBlob = [
    speaker.headline ?? "",
    speaker.summary ?? "",
    speaker.currentCompany ?? "",
    speaker.currentTitle ?? "",
    employerText,
    ...speaker.skills,
    ...speaker.recentTopics,
  ].join(" ");

  const speakerTokens = tokenize(speakerBlob);
  const freq = new Map<string, number>();
  for (const t of speakerTokens) {
    freq.set(t, (freq.get(t) ?? 0) + 1);
  }

  const sharedWords: string[] = [];
  for (const t of freq.keys()) {
    if (userTokens.has(t)) sharedWords.push(t);
  }

  const sharedInterestMatches: string[] = [];
  for (const tag of user.interests) {
    const tt = tag.trim().toLowerCase();
    if (!tt) continue;
    if (speakerBlob.toLowerCase().includes(tt)) {
      sharedInterestMatches.push(tag);
    }
  }

  const userIndustries = tokenize(user.background + " " + user.goals).filter((w) =>
    /(saas|software|finance|health|ai|ml|data|cloud|security|retail|media|hardware|bio|energy)/i.test(
      w,
    ),
  );
  const speakerIndustryHints = tokenize(
    `${speaker.headline ?? ""} ${speaker.summary ?? ""} ${employerText}`,
  );
  const industryOverlap = unique(
    userIndustries.filter((u) => speakerIndustryHints.includes(u)),
  );

  const relevantTopics = unique([
    ...speaker.recentTopics.slice(0, 5),
    ...speaker.skills.slice(0, 8),
  ]);

  const sharedThemes = unique([
    ...sharedInterestMatches,
    ...sharedWords.slice(0, 8).map((w) => w.replace(/^\w/, (c) => c.toUpperCase())),
  ]).slice(0, 10);

  const talkingPoints: string[] = [];
  if (speaker.currentTitle && speaker.currentCompany) {
    talkingPoints.push(`Their current role: ${speaker.currentTitle} at ${speaker.currentCompany}`);
  }
  const recentRole = speaker.employer.find((e) => !e.end_date);
  if (recentRole?.description?.trim()) {
    talkingPoints.push(`Recent scope: ${recentRole.description.slice(0, 180)}${recentRole.description.length > 180 ? "…" : ""}`);
  }
  if (speaker.recentTopics.length) {
    talkingPoints.push(`Themes they have surfaced recently: ${speaker.recentTopics.slice(0, 3).join(", ")}`);
  }
  if (user.goals.trim()) {
    talkingPoints.push(`Your stated goal for the chat: ${user.goals.slice(0, 200)}${user.goals.length > 200 ? "…" : ""}`);
  }

  return {
    sharedThemes,
    talkingPoints: unique(talkingPoints).slice(0, 6),
    sharedInterestMatches: unique(sharedInterestMatches),
    industryOverlap,
    relevantTopics: relevantTopics.slice(0, 12),
  };
}
