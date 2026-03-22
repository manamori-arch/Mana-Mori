"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

type Insights = {
  sharedThemes: string[];
  talkingPoints: string[];
  sharedInterestMatches: string[];
  industryOverlap: string[];
  relevantTopics: string[];
};

type Q = { question: string; reason: string };

type Bundle = {
  icebreakers: Q[];
  shared_interests: Q[];
  career_journey: Q[];
  values: Q[];
  recent_work: Q[];
  follow_ups: Q[];
};

const LABELS: Record<keyof Bundle, string> = {
  icebreakers: "Icebreakers",
  shared_interests: "Shared interests",
  career_journey: "Career journey",
  values: "Values",
  recent_work: "Recent work / topics",
  follow_ups: "Follow-ups",
};

export default function ResultsPage() {
  const params = useParams();
  const id = typeof params.id === "string" ? params.id : "";
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [speaker, setSpeaker] = useState<{
    name: string;
    headline: string | null;
    company: string | null;
    title: string | null;
  } | null>(null);
  const [insights, setInsights] = useState<Insights | null>(null);
  const [questions, setQuestions] = useState<Bundle | null>(null);

  useEffect(() => {
    if (!id) return;
    (async () => {
      setLoading(true);
      setError(null);
      const res = await fetch("/api/generate-questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ speakerId: id }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        speaker?: {
          name: string;
          headline: string | null;
          company: string | null;
          title: string | null;
        };
        insights?: Insights;
        questions?: Bundle;
      };
      if (res.status === 401) {
        setError("Please log in to view results.");
        setLoading(false);
        return;
      }
      if (!res.ok) {
        setError(data.error ?? "Could not generate questions");
        setLoading(false);
        return;
      }
      setSpeaker(data.speaker ?? null);
      setInsights(data.insights ?? null);
      setQuestions(data.questions ?? null);
      setLoading(false);
    })();
  }, [id]);

  if (loading) {
    return <p className="text-sm text-stone-500">Preparing your brief…</p>;
  }

  if (error) {
    return <p className="text-sm text-red-600 dark:text-red-400">{error}</p>;
  }

  if (!speaker || !insights || !questions) {
    return <p className="text-sm text-stone-500">Nothing to show yet.</p>;
  }

  return (
    <div className="space-y-10">
      <header className="space-y-2">
        <p className="text-xs font-medium uppercase tracking-widest text-teal-700 dark:text-teal-400">
          Prep brief
        </p>
        <h1 className="text-2xl font-semibold text-stone-900 dark:text-stone-50">{speaker.name}</h1>
        <p className="text-sm text-stone-600 dark:text-stone-400">{speaker.headline}</p>
        <p className="text-xs text-stone-500">
          {[speaker.title, speaker.company].filter(Boolean).join(" · ")}
        </p>
      </header>

      <section className="space-y-3 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-900">
        <h2 className="text-sm font-semibold text-stone-900 dark:text-stone-50">
          Connection snapshot
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-stone-500">Shared themes</p>
            <ul className="mt-1 list-inside list-disc text-sm text-stone-700 dark:text-stone-300">
              {insights.sharedThemes.length
                ? insights.sharedThemes.map((t) => <li key={t}>{t}</li>)
                : "—"}
            </ul>
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-stone-500">
              Talking points
            </p>
            <ul className="mt-1 list-inside list-disc text-sm text-stone-700 dark:text-stone-300">
              {insights.talkingPoints.length
                ? insights.talkingPoints.map((t) => <li key={t}>{t}</li>)
                : "—"}
            </ul>
          </div>
        </div>
      </section>

      <section className="space-y-8">
        <h2 className="text-sm font-semibold text-stone-900 dark:text-stone-50">
          Personalized questions
        </h2>
        {(Object.keys(LABELS) as (keyof Bundle)[]).map((key) => (
          <div key={key} className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-stone-500">
              {LABELS[key]}
            </h3>
            <ul className="space-y-4">
              {questions[key].map((item, idx) => (
                <li
                  key={`${key}-${idx}`}
                  className="rounded-2xl border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-900"
                >
                  <p className="text-sm font-medium text-stone-900 dark:text-stone-50">
                    {item.question}
                  </p>
                  <p className="mt-2 text-xs text-stone-600 dark:text-stone-400">{item.reason}</p>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>
    </div>
  );
}
