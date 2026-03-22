"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { safeAfterLoginPath } from "@/lib/nav-utils";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const path = mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const res = await fetch(path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Something went wrong");
        return;
      }
      const nextPath = safeAfterLoginPath(searchParams.get("from"));
      router.refresh();
      router.push(nextPath);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md space-y-8">
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold text-stone-900 dark:text-stone-50">
          {mode === "login" ? "Welcome back" : "Create an account"}
        </h1>
        <p className="text-sm text-stone-600 dark:text-stone-400">
          Email and password — no campus domain required.
        </p>
      </div>

      <div className="flex gap-2 rounded-full bg-stone-100 p-1 dark:bg-stone-900">
        {(["login", "register"] as const).map((m) => (
          <button
            key={m}
            type="button"
            className={`flex-1 rounded-full px-3 py-1.5 text-xs font-medium ${
              mode === m
                ? "bg-white text-stone-900 shadow-sm dark:bg-stone-800 dark:text-stone-50"
                : "text-stone-500 dark:text-stone-400"
            }`}
            onClick={() => setMode(m)}
          >
            {m === "login" ? "Log in" : "Register"}
          </button>
        ))}
      </div>

      <form onSubmit={submit} className="space-y-4">
        <label className="block space-y-1 text-sm">
          <span className="text-stone-700 dark:text-stone-300">Email</span>
          <input
            required
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-stone-900 outline-none ring-teal-500/40 focus:border-teal-500 focus:ring-2 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-50"
          />
        </label>
        <label className="block space-y-1 text-sm">
          <span className="text-stone-700 dark:text-stone-300">Password</span>
          <input
            required
            type="password"
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            minLength={mode === "register" ? 8 : 1}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-stone-900 outline-none ring-teal-500/40 focus:border-teal-500 focus:ring-2 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-50"
          />
        </label>
        {error ? <p className="text-sm text-red-600 dark:text-red-400">{error}</p> : null}
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-full bg-teal-600 py-2.5 text-sm font-medium text-white hover:bg-teal-500 disabled:opacity-60 dark:bg-teal-500 dark:text-stone-950 dark:hover:bg-teal-400"
        >
          {loading ? "Please wait…" : mode === "login" ? "Log in" : "Create account"}
        </button>
      </form>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={<p className="text-center text-sm text-stone-500">Loading…</p>}
    >
      <LoginForm />
    </Suspense>
  );
}
