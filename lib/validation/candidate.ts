import type { CrustEducation, CrustEmployer, SpeakerCandidate } from "@/lib/types/speaker";

export function parseStoredCandidate(c: Record<string, unknown>): SpeakerCandidate | null {
  if (typeof c.id !== "string" || typeof c.name !== "string") return null;
  return {
    id: c.id,
    name: c.name,
    headline: typeof c.headline === "string" ? c.headline : null,
    currentCompany: typeof c.currentCompany === "string" ? c.currentCompany : null,
    currentTitle: typeof c.currentTitle === "string" ? c.currentTitle : null,
    location: typeof c.location === "string" ? c.location : null,
    linkedinUrl: typeof c.linkedinUrl === "string" ? c.linkedinUrl : null,
    linkedinUrn: typeof c.linkedinUrn === "string" ? c.linkedinUrn : null,
    summary: typeof c.summary === "string" ? c.summary : null,
    skills: Array.isArray(c.skills) ? c.skills.filter((s): s is string => typeof s === "string") : [],
    employer: Array.isArray(c.employer) ? (c.employer as CrustEmployer[]) : [],
    education: Array.isArray(c.education) ? (c.education as CrustEducation[]) : [],
    twitterHandle: typeof c.twitterHandle === "string" ? c.twitterHandle : null,
    recentTopics: Array.isArray(c.recentTopics)
      ? c.recentTopics.filter((s): s is string => typeof s === "string")
      : [],
    profilePictureUrl:
      typeof c.profilePictureUrl === "string" ? c.profilePictureUrl : null,
    raw: typeof c.raw === "object" && c.raw !== null ? (c.raw as Record<string, unknown>) : {},
  };
}
