/** After login: only allow same-origin relative paths (no open redirects). */
export function safeAfterLoginPath(raw: string | null, fallback = "/speaker-search"): string {
  if (!raw || typeof raw !== "string") return fallback;
  const t = raw.trim();
  if (!t.startsWith("/") || t.startsWith("//")) return fallback;
  if (t.includes("://") || t.includes("@")) return fallback;
  return t;
}
