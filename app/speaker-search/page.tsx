"use client";

import type { SpeakerCandidate } from "@/lib/types/speaker";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function SpeakerSearchPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [title, setTitle] = useState("");
  const [candidates, setCandidates] = useState<SpeakerCandidate[]>([]);
  const [source, setSource] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [selectBusy, setSelectBusy] = useState<string | null>(null);

  async function search(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    setCandidates([]);
    setSource(null);
    try {
      const res = await fetch("/api/speaker/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          company: company || undefined,
          title: title || undefined,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        candidates?: SpeakerCandidate[];
        source?: string;
      };
      if (res.status === 401) {
        setError("Please log in first.");
        return;
      }
      if (!res.ok) {
        setError(data.error ?? "Search failed");
        return;
      }
      setCandidates(data.candidates ?? []);
      setSource(data.source ?? null);
    } finally {
      setBusy(false);
    }
  }

  async function selectCandidate(c: SpeakerCandidate) {
    setSelectBusy(c.id);
    setError(null);
    try {
      let candidate = c;
      if (c.linkedinUrl) {
        const enrich = await fetch("/api/speaker/enrich", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ linkedinUrl: c.linkedinUrl }),
        });
        if (enrich.ok) {
          const ej = (await enrich.json().catch(() => ({}))) as {
            recentTopics?: string[];
            timedOut?: boolean;
            message?: string;
          };
          if (Array.isArray(ej.recentTopics) && ej.recentTopics.length > 0) {
            const merged = [...c.recentTopics, ...ej.recentTopics];
            candidate = { ...c, recentTopics: [...new Set(merged)] };
          }
        }
      }

      const res = await fetch("/api/speaker/select", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ candidate }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string; speakerId?: string };
      if (res.status === 401) {
        setError("Please log in first.");
        return;
      }
      if (!res.ok || !data.speakerId) {
        setError(data.error ?? "Could not save speaker");
        return;
      }
      router.push(`/results/${data.speakerId}`);
    } finally {
      setSelectBusy(null);
    }
  }

  return (
    <div className="space-y-10">
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold text-stone-900 dark:text-stone-50">Speaker search</h1>
        <p className="text-sm text-stone-600 dark:text-stone-400">
          We pull public professional data (Crustdata when configured). When you confirm someone with
          a LinkedIn URL, we optionally fetch recent public posts for richer &quot;recent work&quot;
          prompts (can take up to about a minute). Pick the right person before anything is stored.
        </p>
      </div>

      <form onSubmit={search} className="space-y-4 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-900">
        <label className="block space-y-1 text-sm">
          <span className="font-medium text-stone-800 dark:text-stone-200">Name</span>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-50"
            placeholder="Jordan Lee"
          />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block space-y-1 text-sm">
            <span className="font-medium text-stone-800 dark:text-stone-200">Company (optional)</span>
            <input
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-50"
              placeholder="Acme Corp"
            />
          </label>
          <label className="block space-y-1 text-sm">
            <span className="font-medium text-stone-800 dark:text-stone-200">Title (optional)</span>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-50"
              placeholder="VP Product"
            />
          </label>
        </div>
        {error ? <p className="text-sm text-red-600 dark:text-red-400">{error}</p> : null}
        <button
          type="submit"
          disabled={busy}
          className="rounded-full bg-teal-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-teal-500 disabled:opacity-60 dark:bg-teal-500 dark:text-stone-950"
        >
          {busy ? "Searching…" : "Search"}
        </button>
      </form>

      {source ? (
        <p className="text-xs text-stone-500">
          Data source:{" "}
          <span className="font-mono">
            {source === "crustdata" ? "Crustdata API" : "mock (set CRESTDATA_API_KEY for live data)"}
          </span>
        </p>
      ) : null}

      {candidates.length > 0 ? (
        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-stone-900 dark:text-stone-50">
            Select the right person
          </h2>
          <ul className="space-y-3">
            {candidates.map((c) => (
              <li
                key={c.id}
                className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm dark:border-stone-800 dark:bg-stone-900"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="space-y-1">
                    <p className="font-medium text-stone-900 dark:text-stone-50">{c.name}</p>
                    <p className="text-sm text-stone-600 dark:text-stone-400">{c.headline}</p>
                    <p className="text-xs text-stone-500">
                      {[c.currentTitle, c.currentCompany].filter(Boolean).join(" · ")}
                      {c.location ? ` · ${c.location}` : ""}
                    </p>
                    {c.linkedinUrl ? (
                      <a
                        href={c.linkedinUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs text-teal-700 underline dark:text-teal-400"
                      >
                        LinkedIn profile
                      </a>
                    ) : null}
                    {c.twitterHandle ? (
                      <p className="text-xs text-stone-500">X / Twitter: @{c.twitterHandle}</p>
                    ) : null}
                  </div>
                  <button
                    type="button"
                    disabled={selectBusy !== null}
                    onClick={() => selectCandidate(c)}
                    className="h-fit shrink-0 rounded-full border border-stone-300 px-4 py-2 text-sm font-medium hover:border-teal-500 hover:text-teal-700 disabled:opacity-50 dark:border-stone-600 dark:hover:text-teal-300"
                  >
                    {selectBusy === c.id
                      ? c.linkedinUrl
                        ? "Enriching & saving…"
                        : "Saving…"
                      : "This is them"}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
