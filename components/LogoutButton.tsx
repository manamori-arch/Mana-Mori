"use client";

import { useRouter } from "next/navigation";

export function LogoutButton() {
  const router = useRouter();
  return (
    <button
      type="button"
      className="text-sm text-stone-600 hover:text-teal-700 dark:text-stone-400 dark:hover:text-teal-300"
      onClick={async () => {
        await fetch("/api/auth/logout", { method: "POST" });
        router.refresh();
        router.push("/login");
      }}
    >
      Log out
    </button>
  );
}
