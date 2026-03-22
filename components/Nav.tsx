import Link from "next/link";
import { getSessionFromCookies } from "@/lib/auth/session";
import { LogoutButton } from "@/components/LogoutButton";

export async function Nav() {
  const session = await getSessionFromCookies();

  return (
    <header className="border-b border-stone-200 bg-white/80 backdrop-blur-md dark:border-stone-800 dark:bg-stone-950/80">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link
          href="/"
          className="text-sm font-semibold tracking-tight text-stone-900 dark:text-stone-50"
        >
          Convo Prep
        </Link>
        <nav className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-stone-600 dark:text-stone-400">
          <Link href="/speaker-search" className="hover:text-teal-700 dark:hover:text-teal-300">
            Speaker
          </Link>
          <Link href="/profile" className="hover:text-teal-700 dark:hover:text-teal-300">
            Profile
          </Link>
          {session ? (
            <>
              <span className="hidden text-xs text-stone-400 sm:inline">{session.email}</span>
              <LogoutButton />
            </>
          ) : (
            <Link href="/login" className="hover:text-teal-700 dark:hover:text-teal-300">
              Login
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
