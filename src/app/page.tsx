import Link from "next/link";
import { getCurrentUser } from "@/lib/session";
import { joinAction } from "./actions";
import { RULES_TEXT } from "@/lib/scoring";

export const dynamic = "force-dynamic";

export default async function Home() {
  let user = null;
  try {
    user = await getCurrentUser();
  } catch {
    // DB not connected — the join form below still renders.
  }

  return (
    <div className="space-y-10 max-w-xl mx-auto">
      <section className="text-center space-y-3 pt-6">
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight">
          World Cup 2026 Predictions
        </h1>
        <p className="text-neutral-500">
          Call every match, pick your champion, and see who knows ball.
          <br className="hidden sm:block" /> June 11 – July 19, 2026.
        </p>
      </section>

      {user ? (
        <section className="rounded-xl bg-white border border-neutral-200 p-6 text-center space-y-5">
          <p className="text-lg">
            Hey <span className="font-semibold">{user.username}</span> 👋
          </p>
          <div className="flex flex-wrap justify-center gap-2.5">
            <Link
              href="/predict"
              className="px-5 py-2.5 rounded-lg bg-neutral-900 text-white text-sm font-medium hover:bg-neutral-700 transition-colors"
            >
              Make picks
            </Link>
            <Link
              href="/picks"
              className="px-5 py-2.5 rounded-lg bg-white border border-neutral-300 text-sm font-medium hover:border-neutral-400 transition-colors"
            >
              Everyone&apos;s picks
            </Link>
            <Link
              href="/leaderboard"
              className="px-5 py-2.5 rounded-lg bg-white border border-neutral-300 text-sm font-medium hover:border-neutral-400 transition-colors"
            >
              Leaderboard
            </Link>
          </div>
        </section>
      ) : (
        <section className="rounded-xl bg-white border border-neutral-200 p-6 space-y-4">
          <div className="text-center space-y-1">
            <h2 className="font-semibold text-lg">Join the pool</h2>
            <p className="text-sm text-neutral-500">
              Just pick a username — no password. Use the same name on any
              device to find your picks again.
            </p>
          </div>
          <form action={joinAction} className="flex gap-2">
            <input
              name="username"
              required
              maxLength={24}
              autoComplete="off"
              placeholder="Your name"
              className="flex-1 rounded-lg border border-neutral-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-400"
            />
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-neutral-900 text-white font-medium hover:bg-neutral-700 transition-colors"
            >
              Go
            </button>
          </form>
        </section>
      )}

      <section className="text-center space-y-3">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
          How it works
        </h2>
        <ul className="space-y-1.5 text-sm text-neutral-600">
          {RULES_TEXT.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}
