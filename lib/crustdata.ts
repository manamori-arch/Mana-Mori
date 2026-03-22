import { candidateFromCrustProfile, type SpeakerCandidate } from "./types/speaker";

const CRUST_BASE = "https://api.crustdata.com";

function crustSocialAuthHeaders(token: string): Record<string, string> {
  return {
    Accept: "application/json, text/plain, */*",
    Authorization: `Token ${token}`,
  };
}

function extractPostBodies(payload: unknown): string[] {
  const texts: string[] = [];
  const push = (s: unknown) => {
    if (typeof s === "string") {
      const t = s.trim();
      if (t) texts.push(t);
    }
  };

  let rows: unknown[] = [];
  if (Array.isArray(payload)) {
    rows = payload;
  } else if (payload && typeof payload === "object") {
    const o = payload as Record<string, unknown>;
    for (const k of ["posts", "data", "results", "social_posts", "items"]) {
      if (Array.isArray(o[k])) {
        rows = o[k] as unknown[];
        break;
      }
    }
  }

  for (const row of rows) {
    if (!row || typeof row !== "object") continue;
    const r = row as Record<string, unknown>;
    const nested = r.post && typeof r.post === "object" ? (r.post as Record<string, unknown>) : r;
    push(
      nested.text ??
        nested.content ??
        nested.post_text ??
        nested.body ??
        nested.summary ??
        nested.title ??
        nested.headline,
    );
  }
  return texts;
}

/** Short snippets from post text for "recent work / topics" (max ~8). */
export function recentTopicsFromPostTexts(texts: string[], max = 8): string[] {
  const out: string[] = [];
  for (const t of texts) {
    const one = t.replace(/\s+/g, " ").trim();
    if (!one) continue;
    const short = one.length > 140 ? `${one.slice(0, 137)}…` : one;
    out.push(short);
    if (out.length >= max) break;
  }
  return out;
}

/**
 * Crustdata Social Posts by Person (GET). Docs use `Authorization: Token`.
 * https://api.crustdata.com/screener/social_posts?person_linkedin_url=...&page=1
 * Can be slow (often 30–60s); use a generous timeout on the caller.
 */
export async function fetchRecentTopicsFromSocialPosts(
  personLinkedinUrl: string,
  signal?: AbortSignal,
): Promise<string[]> {
  const token = process.env.CRUSTDATA_API_KEY;
  if (!token || !personLinkedinUrl.trim()) return [];

  const url = new URL(`${CRUST_BASE}/screener/social_posts`);
  url.searchParams.set("person_linkedin_url", personLinkedinUrl.trim());
  url.searchParams.set("page", "1");

  let res = await fetch(url.toString(), {
    method: "GET",
    headers: crustSocialAuthHeaders(token),
    signal,
    cache: "no-store",
  });

  if (res.status === 401) {
    res = await fetch(url.toString(), {
      method: "GET",
      headers: {
        Accept: "application/json, text/plain, */*",
        Authorization: `Bearer ${token}`,
      },
      signal,
      cache: "no-store",
    });
  }

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    console.error("Crustdata social_posts failed", res.status, errText.slice(0, 500));
    return [];
  }

  let data: unknown;
  try {
    data = await res.json();
  } catch {
    return [];
  }

  return recentTopicsFromPostTexts(extractPostBodies(data));
}

function parseName(full: string): { first: string; last: string } {
  const t = full.trim();
  if (!t) return { first: "Unknown", last: "Person" };
  const parts = t.split(/\s+/);
  if (parts.length === 1) return { first: parts[0], last: parts[0] };
  return { first: parts[0], last: parts.slice(1).join(" ") };
}

export async function searchPeopleCrustdata(params: {
  name: string;
  company?: string;
  title?: string;
}): Promise<{ candidates: SpeakerCandidate[]; source: "crustdata" | "mock" }> {
  const token = process.env.CRUSTDATA_API_KEY;
  if (!token) {
    return { candidates: mockCandidates(params), source: "mock" };
  }

  const { first, last } = parseName(params.name);
  const filters: Array<Record<string, unknown>> = [
    { filter_type: "FIRST_NAME", type: "in", value: [first] },
    { filter_type: "LAST_NAME", type: "in", value: [last] },
  ];
  if (params.company?.trim()) {
    filters.push({
      filter_type: "CURRENT_COMPANY",
      type: "in",
      value: [params.company.trim()],
    });
  }
  if (params.title?.trim()) {
    filters.push({
      filter_type: "CURRENT_TITLE",
      type: "in",
      value: [params.title.trim()],
    });
  }

  try {
    const res = await fetch(`${CRUST_BASE}/screener/person/search`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ filters, page: 1 }),
    });

    if (!res.ok) {
      const errText = await res.text();
      console.error("Crustdata search failed", res.status, errText);
      return { candidates: mockCandidates(params), source: "mock" };
    }

    const data = (await res.json()) as { profiles?: Record<string, unknown>[] };
    const profiles = Array.isArray(data.profiles) ? data.profiles : [];
    const candidates = profiles.map((p) => candidateFromCrustProfile(p));
    if (candidates.length === 0) {
      return { candidates: mockCandidates(params), source: "mock" };
    }
    return { candidates, source: "crustdata" };
  } catch (e) {
    console.error("Crustdata request error", e);
    return { candidates: mockCandidates(params), source: "mock" };
  }
}

function mockCandidates(params: { name: string; company?: string; title?: string }): SpeakerCandidate[] {
  const base = params.name.trim() || "Alex Rivera";
  return [
    {
      id: "mock-1",
      name: base,
      headline: params.title
        ? `${params.title} at ${params.company ?? "a growth-stage company"}`
        : "Product leader · builds teams that ship",
      currentCompany: params.company ?? "Northwind Labs",
      currentTitle: params.title ?? "VP Product",
      location: "San Francisco Bay Area",
      linkedinUrl: "https://www.linkedin.com/in/example-profile",
      linkedinUrn: "mock-urn-1",
      summary:
        "Focused on zero-to-one products, GTM alignment, and mentoring PMs. Previously scaled B2B SaaS from Series A to C.",
      skills: ["Product Strategy", "Go-to-market", "Leadership", "AI/ML products"],
      employer: [
        {
          title: params.title ?? "VP, Product",
          company_name: params.company ?? "Northwind Labs",
          start_date: "2022-01-01T00:00:00",
          end_date: null,
          location: "Remote",
          description: "Owns roadmap, pricing experiments, and launch rhythm.",
        },
        {
          title: "Director of Product",
          company_name: "Contoso",
          start_date: "2018-06-01T00:00:00",
          end_date: "2021-12-01T00:00:00",
          location: "Seattle, WA",
          description: "Led platform team; shipped analytics suite.",
        },
      ],
      education: [
        {
          degree_name: "MBA",
          institute_name: "Example University",
          field_of_study: "Business",
          start_date: "2014-01-01T00:00:00",
          end_date: "2016-01-01T00:00:00",
        },
      ],
      twitterHandle: "example_pm",
      recentTopics: ["hiring PMs", "AI copilots", "founder mode"],
      profilePictureUrl: null,
      raw: { mock: true },
    },
    {
      id: "mock-2",
      name: `${base} (similar)`,
      headline: "Operator · GTM · Board advisor",
      currentCompany: params.company ?? "Fabrikam",
      currentTitle: "Chief Revenue Officer",
      location: "New York City",
      linkedinUrl: "https://www.linkedin.com/in/example-profile-alt",
      linkedinUrn: "mock-urn-2",
      summary: "Revenue leadership across enterprise SaaS. Cares about pipeline quality and customer proof.",
      skills: ["Enterprise Sales", "RevOps", "Board reporting", "Pricing"],
      employer: [
        {
          title: "CRO",
          company_name: params.company ?? "Fabrikam",
          start_date: "2020-03-01T00:00:00",
          end_date: null,
          location: "NYC",
          description: "",
        },
      ],
      education: [],
      twitterHandle: null,
      recentTopics: ["enterprise deals", "forecasting"],
      profilePictureUrl: null,
      raw: { mock: true },
    },
  ];
}
