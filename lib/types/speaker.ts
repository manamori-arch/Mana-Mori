export type SpeakerCandidate = {
  id: string;
  name: string;
  headline: string | null;
  currentCompany: string | null;
  currentTitle: string | null;
  location: string | null;
  linkedinUrl: string | null;
  linkedinUrn: string | null;
  summary: string | null;
  skills: string[];
  employer: CrustEmployer[];
  education: CrustEducation[];
  twitterHandle: string | null;
  recentTopics: string[];
  profilePictureUrl: string | null;
  raw: Record<string, unknown>;
};

export type CrustEmployer = {
  title?: string | null;
  company_name?: string | null;
  start_date?: string | null;
  end_date?: string | null;
  location?: string | null;
  description?: string | null;
};

export type CrustEducation = {
  degree_name?: string | null;
  institute_name?: string | null;
  field_of_study?: string | null;
  start_date?: string | null;
  end_date?: string | null;
};

export function candidateFromCrustProfile(p: Record<string, unknown>): SpeakerCandidate {
  const employer = (Array.isArray(p.employer) ? p.employer : []) as CrustEmployer[];
  const education = (Array.isArray(p.education_background)
    ? p.education_background
    : []) as CrustEducation[];
  const skills = (Array.isArray(p.skills) ? p.skills : []) as string[];
  const linkedinUrn =
    typeof p.linkedin_profile_urn === "string" ? p.linkedin_profile_urn : null;
  const linkedinUrl =
    typeof p.flagship_profile_url === "string"
      ? p.flagship_profile_url
      : typeof p.linkedin_profile_url === "string"
        ? p.linkedin_profile_url
        : null;
  const twitterHandle =
    typeof p.twitter_handle === "string"
      ? p.twitter_handle
      : extractTwitterHandle(typeof p.twitter_url === "string" ? p.twitter_url : null);

  return {
    id: linkedinUrn ?? linkedinUrl ?? crypto.randomUUID(),
    name: String(p.name ?? "Unknown"),
    headline: typeof p.headline === "string" ? p.headline : null,
    currentCompany: typeof p.current_company === "string" ? p.current_company : null,
    currentTitle: typeof p.current_title === "string" ? p.current_title : null,
    location: typeof p.location === "string" ? p.location : null,
    linkedinUrl,
    linkedinUrn,
    summary: typeof p.summary === "string" ? p.summary : null,
    skills,
    employer,
    education,
    twitterHandle,
    recentTopics: [],
    profilePictureUrl:
      typeof p.profile_picture_url === "string" ? p.profile_picture_url : null,
    raw: p,
  };
}

function extractTwitterHandle(url: string | null): string | null {
  if (!url) return null;
  try {
    const m = url.match(/(?:twitter\.com|x\.com)\/([^/?#]+)/i);
    return m?.[1] ?? null;
  } catch {
    return null;
  }
}
