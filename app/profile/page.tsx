"use client";

import { useEffect, useState } from "react";

export default function ProfilePage() {
  const [interests, setInterests] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");
  const [background, setBackground] = useState("");
  const [goals, setGoals] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const res = await fetch("/api/profile");
      if (res.status === 401) {
        setLoading(false);
        setStatus("Log in to edit your profile.");
        return;
      }
      if (!res.ok) {
        setLoading(false);
        setStatus("Could not load profile.");
        return;
      }
      const data = (await res.json()) as {
        interests: string[];
        background: string;
        goals: string;
      };
      setInterests(data.interests ?? []);
      setBackground(data.background ?? "");
      setGoals(data.goals ?? "");
      setLoading(false);
    })();
  }, []);

  function addTag() {
    const t = tagInput.trim();
    if (!t) return;
    if (interests.includes(t)) {
      setTagInput("");
      return;
    }
    setInterests((prev) => [...prev, t]);
    setTagInput("");
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setStatus(null);
    const res = await fetch("/api/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ interests, background, goals }),
    });
    if (res.status === 401) {
      setStatus("You need to log in again.");
      return;
    }
    if (!res.ok) {
      setStatus("Save failed.");
      return;
    }
    setStatus("Saved.");
  }

  if (loading) {
    return <p className="text-sm text-stone-500">Loading profile…</p>;
  }

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold text-stone-900 dark:text-stone-50">Your profile</h1>
        <p className="text-sm text-stone-600 dark:text-stone-400">
          Interests become hooks for shared themes; goals steer the question generator.
        </p>
      </div>

      <form onSubmit={save} className="space-y-6">
        <div className="space-y-2">
          <label className="text-sm font-medium text-stone-800 dark:text-stone-200">
            Interests (tags)
          </label>
          <div className="flex flex-wrap gap-2">
            {interests.map((t) => (
              <button
                key={t}
                type="button"
                className="group inline-flex items-center gap-1 rounded-full bg-stone-100 px-3 py-1 text-xs text-stone-800 dark:bg-stone-800 dark:text-stone-100"
                onClick={() => setInterests((prev) => prev.filter((x) => x !== t))}
              >
                {t}
                <span className="text-stone-400 group-hover:text-red-500">×</span>
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addTag();
                }
              }}
              placeholder="e.g. climate tech, angel investing"
              className="flex-1 rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm dark:border-stone-700 dark:bg-stone-950 dark:text-stone-50"
            />
            <button
              type="button"
              onClick={addTag}
              className="rounded-xl border border-stone-300 px-3 py-2 text-sm dark:border-stone-600"
            >
              Add
            </button>
          </div>
        </div>

        <label className="block space-y-1 text-sm">
          <span className="font-medium text-stone-800 dark:text-stone-200">Background</span>
          <textarea
            value={background}
            onChange={(e) => setBackground(e.target.value)}
            rows={5}
            className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-stone-900 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-50"
            placeholder="What you do, what you care about, industries you've worked in…"
          />
        </label>

        <label className="block space-y-1 text-sm">
          <span className="font-medium text-stone-800 dark:text-stone-200">
            Goals for these conversations
          </span>
          <textarea
            value={goals}
            onChange={(e) => setGoals(e.target.value)}
            rows={4}
            className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-stone-900 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-50"
            placeholder="Why you want the chat: advice, partnership, job, mentorship…"
          />
        </label>

        {status ? <p className="text-sm text-stone-600 dark:text-stone-400">{status}</p> : null}

        <button
          type="submit"
          className="rounded-full bg-teal-600 px-6 py-2.5 text-sm font-medium text-white hover:bg-teal-500 dark:bg-teal-500 dark:text-stone-950 dark:hover:bg-teal-400"
        >
          Save profile
        </button>
      </form>
    </div>
  );
}
