import OpenAI from "openai";
import { z } from "zod";
import type { ConnectionInsights } from "./connection-engine";
import type { SpeakerCandidate } from "./types/speaker";

const Item = z.object({
  question: z.string(),
  reason: z.string(),
});

const OutputSchema = z.object({
  icebreakers: z.array(Item).min(1),
  shared_interests: z.array(Item).min(1),
  career_journey: z.array(Item).min(1),
  values: z.array(Item).min(1),
  recent_work: z.array(Item).min(1),
  follow_ups: z.array(Item).min(1),
});

export type QuestionBundle = z.infer<typeof OutputSchema>;

export async function generateQuestions(params: {
  user: { interests: string[]; background: string; goals: string };
  speaker: SpeakerCandidate;
  insights: ConnectionInsights;
}): Promise<QuestionBundle> {
  const key = process.env.OPENAI_API_KEY;
  if (!key) {
    return mockQuestions(params);
  }

  const client = new OpenAI({ apiKey: key });
  const speakerContext = JSON.stringify(
    {
      name: params.speaker.name,
      headline: params.speaker.headline,
      company: params.speaker.currentCompany,
      title: params.speaker.currentTitle,
      location: params.speaker.location,
      summary: params.speaker.summary,
      skills: params.speaker.skills,
      employer: params.speaker.employer,
      education: params.speaker.education,
      twitter: params.speaker.twitterHandle,
      recentTopics: params.speaker.recentTopics,
    },
    null,
    2,
  );

  const userContext = JSON.stringify(
    {
      interests: params.user.interests,
      background: params.user.background,
      goals: params.user.goals,
    },
    null,
    2,
  );

  const insightsContext = JSON.stringify(params.insights, null, 2);

  const completion = await client.chat.completions.create({
    model: process.env.OPENAI_MODEL ?? "gpt-4o-mini",
    temperature: 0.7,
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content: `You help someone prepare for a real conversation with a specific person.
Return ONLY valid JSON matching this shape (no markdown):
{
  "icebreakers": [{"question":"...","reason":"..."}],
  "shared_interests": [...],
  "career_journey": [...],
  "values": [...],
  "recent_work": [...],
  "follow_ups": [...]
}
Rules:
- Questions must be specific to THIS speaker using the provided public context.
- Align questions with the user's goals without sounding transactional.
- Prefer open-ended, natural phrasing you'd say out loud.
- Each category: exactly 3 items.
- "reason" is one short sentence: why this question builds rapport or opens a useful thread.`,
      },
      {
        role: "user",
        content: `Speaker public context:\n${speakerContext}\n\nUser context:\n${userContext}\n\nLightweight connection analysis (use as hints, not facts):\n${insightsContext}`,
      },
    ],
  });

  const raw = completion.choices[0]?.message?.content;
  if (!raw) {
    return mockQuestions(params);
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return mockQuestions(params);
  }

  const result = OutputSchema.safeParse(parsed);
  if (!result.success) {
    return mockQuestions(params);
  }
  return result.data;
}

function mockQuestions(params: {
  user: { interests: string[]; background: string; goals: string };
  speaker: SpeakerCandidate;
  insights: ConnectionInsights;
}): QuestionBundle {
  const co = params.speaker.currentCompany ?? "your company";
  const theme = params.insights.sharedThemes[0] ?? params.user.interests[0] ?? "your work";

  const mk = (q: string, r: string) => ({ question: q, reason: r });

  return {
    icebreakers: [
      mk(
        `I've been looking forward to this — what's been most energizing for you at ${co} lately?`,
        "Opens with their world, not yours; easy to answer warmly.",
      ),
      mk(
        `How did you end up in ${params.speaker.currentTitle ?? "this kind of role"} — was there a pivot moment?`,
        "Invites a story without feeling like an interview.",
      ),
      mk(
        `What's a misconception people often have about the problems you're working on?`,
        "Gives them expertise airtime and shows curiosity.",
      ),
    ],
    shared_interests: [
      mk(
        `I'm curious how you think about ${theme} in practice — what does 'good' look like on your team?`,
        "Ties to overlap themes while staying conversational.",
      ),
      mk(
        `When you're hiring or partnering, what signals do you trust beyond the resume?`,
        "Useful if the user's goal is networking or roles.",
      ),
      mk(
        `Is there a project right now where you're learning something unexpected?`,
        "Surfaces freshness without demanding confidential detail.",
      ),
    ],
    career_journey: [
      mk(
        `Looking back, what prepared you most for the scope you have today?`,
        "Career narrative without sounding like a panel question.",
      ),
      mk(
        `What trade-offs have you had to accept as you've taken on bigger leadership scope?`,
        "Adult, reflective, respects complexity.",
      ),
      mk(
        `Who shaped how you lead — a manager, a peer, or even a bad example?`,
        "Human and memorable.",
      ),
    ],
    values: [
      mk(
        `What do you optimize for when priorities collide — speed, quality, people, or revenue?`,
        "Surfaces values through decisions, not slogans.",
      ),
      mk(
        `How do you stay honest with your team when the roadmap has to change?`,
        "Shows maturity and invites their philosophy.",
      ),
      mk(
        `What would make this conversation a good use of your time today?`,
        "Directly aligns with respect for their time.",
      ),
    ],
    recent_work: [
      mk(
        `I saw threads around ${params.speaker.recentTopics[0] ?? params.speaker.headline ?? "your recent focus"} — what's the part you're most excited about?`,
        "Anchors to observable public themes when present.",
      ),
      mk(
        `What's the bottleneck you're trying to remove for your org this quarter?`,
        "Recent-work grounded without needing insider data.",
      ),
      mk(
        `If we talk again in a year, what would 'progress' look like for you?`,
        "Forward-looking without being presumptuous.",
      ),
    ],
    follow_ups: [
      mk(
        `Would you be open to a short follow-up if I share a perspective on ${theme}?`,
        "Clear, low-pressure close aligned to user intent.",
      ),
      mk(
        `Is there someone in your orbit I should meet who cares about the same problems?`,
        "Natural networking follow-up if that's the goal.",
      ),
      mk(
        `What's the best way to stay useful to you — occasional notes, intros, or something else?`,
        "Signals relationship thinking, not extraction.",
      ),
    ],
  };
}
