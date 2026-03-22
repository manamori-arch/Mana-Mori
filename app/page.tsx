import Link from "next/link";

export default function HomePage() {
  return (
    <div className="space-y-10">
      <section className="space-y-4">
        <p className="text-xs font-medium uppercase tracking-widest text-teal-700 dark:text-teal-400">
          Conversation prep
        </p>
        <h1 className="text-balance text-3xl font-semibold tracking-tight text-stone-900 dark:text-stone-50 sm:text-4xl">
          Questions tailored to a real person—not a generic template.
        </h1>
        <p className="max-w-2xl text-pretty text-stone-600 dark:text-stone-400">
          Enter a speaker, confirm the right public profile, add a few lines about you, and get
          open-ended questions grounded in their LinkedIn-style data and your goals.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <Link
            href="/speaker-search"
            className="inline-flex items-center justify-center rounded-full bg-teal-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-teal-500 dark:bg-teal-500 dark:text-stone-950 dark:hover:bg-teal-400"
          >
            Find a speaker
          </Link>
          <Link
            href="/profile"
            className="inline-flex items-center justify-center rounded-full border border-stone-300 px-5 py-2.5 text-sm font-medium text-stone-800 hover:border-stone-400 dark:border-stone-700 dark:text-stone-100 dark:hover:border-stone-500"
          >
            Your profile
          </Link>
        </div>
      </section>

      <section className="grid gap-6 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm dark:border-stone-800 dark:bg-stone-900 sm:grid-cols-3">
        {[
          {
            title: "Confirm the right person",
            body: "Search Crustdata (or mock data) and pick the profile that matches.",
          },
          {
            title: "Light connection map",
            body: "Shared themes and talking points from simple text overlap—fast, explainable.",
          },
          {
            title: "Questions that land",
            body: "Six categories, each with a reason why the question opens a real thread.",
          },
        ].map((x) => (
          <div key={x.title} className="space-y-2">
            <h2 className="text-sm font-semibold text-stone-900 dark:text-stone-50">{x.title}</h2>
            <p className="text-sm text-stone-600 dark:text-stone-400">{x.body}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
