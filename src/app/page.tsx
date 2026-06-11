import Link from "next/link";
import { getCurrentUser } from "@/lib/session";
import { joinAction, confirmJoinAction } from "./actions";
import { RULES_TEXT } from "@/lib/scoring";

export const dynamic = "force-dynamic";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ taken?: string }>;
}) {
  const { taken } = await searchParams;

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
          Rank the groups, build your bracket, and see who knows ball.
          <br className="hidden sm:block" /> June 11 – July 19, 2026.
        </p>
      </section>

      {user ? (
        <Dashboard username={user.username} />
      ) : taken ? (
        <section className="rounded-xl bg-white border border-neutral-200 p-6 max-w-md mx-auto space-y-4">
          <div className="text-center space-y-1">
            <h2 className="font-semibold text-lg">
              &ldquo;{taken}&rdquo; already has picks
            </h2>
            <p className="text-sm text-neutral-500">
              Someone&apos;s already using that name. If that&apos;s you,
              continue to edit your predictions. If not, pick a different name.
            </p>
          </div>
          <form action={confirmJoinAction} className="space-y-2">
            <input type="hidden" name="username" value={taken} />
            <button
              type="submit"
              className="w-full px-5 py-2.5 rounded-lg bg-neutral-900 text-white font-medium hover:bg-neutral-700 transition-colors"
            >
              Yes, that&apos;s me — continue
            </button>
          </form>
          <Link
            href="/"
            className="block text-center text-sm text-neutral-500 hover:text-neutral-900"
          >
            Use a different name
          </Link>
        </section>
      ) : (
        <section className="rounded-xl bg-white border border-neutral-200 p-6 max-w-md mx-auto space-y-4">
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

function Dashboard({ username }: { username: string }) {
  return (
    <section className="rounded-xl bg-white border border-neutral-200 p-6 text-center space-y-5">
      <p className="text-lg">
        Hey <span className="font-semibold">{username}</span> 👋
      </p>
      <div className="flex flex-wrap justify-center gap-2.5">
        <Link
          href="/predict"
          className="px-5 py-2.5 rounded-lg bg-neutral-900 text-white text-sm font-medium hover:bg-neutral-700 transition-colors"
        >
          Rank groups
        </Link>
        <Link
          href="/bracket"
          className="px-5 py-2.5 rounded-lg bg-white border border-neutral-300 text-sm font-medium hover:border-neutral-400 transition-colors"
        >
          Build bracket
        </Link>
        <Link
          href="/leaderboard"
          className="px-5 py-2.5 rounded-lg bg-white border border-neutral-300 text-sm font-medium hover:border-neutral-400 transition-colors"
        >
          Leaderboard
        </Link>
      </div>
    </section>
  );
}
