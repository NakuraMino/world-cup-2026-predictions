import Link from "next/link";
import { getCurrentUser } from "@/lib/session";
import { joinAction } from "./actions";
import { RULES_TEXT } from "@/lib/scoring";

export const dynamic = "force-dynamic";

export default async function Home() {
  let user = null;
  let dbError = false;
  try {
    user = await getCurrentUser();
  } catch {
    dbError = true;
  }

  return (
    <div className="space-y-8">
      <section className="text-center space-y-3 pt-4">
        <h1 className="text-4xl font-bold tracking-tight">
          World Cup 2026 Prediction Pool
        </h1>
        <p className="text-slate-600 max-w-xl mx-auto">
          Predict every match, pick your champion, and climb the leaderboard
          against your friends. June 11 – July 19, 2026.
        </p>
      </section>

      {dbError && (
        <div className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
          <strong>Almost ready.</strong> The database isn&apos;t connected yet.
          Add your Supabase keys to <code>.env.local</code> and run the seed
          from the <Link href="/results" className="underline">admin page</Link>.
        </div>
      )}

      {user ? (
        <section className="rounded-xl bg-white shadow-sm border border-slate-200 p-6 text-center space-y-4">
          <p className="text-lg">
            Welcome back, <span className="font-semibold">{user.username}</span> 👋
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              href="/predict"
              className="px-5 py-2.5 rounded-lg bg-emerald-700 text-white font-medium hover:bg-emerald-800"
            >
              Make / edit predictions
            </Link>
            <Link
              href="/picks"
              className="px-5 py-2.5 rounded-lg bg-white border border-slate-300 font-medium hover:bg-slate-50"
            >
              See everyone&apos;s picks
            </Link>
            <Link
              href="/leaderboard"
              className="px-5 py-2.5 rounded-lg bg-white border border-slate-300 font-medium hover:bg-slate-50"
            >
              Leaderboard
            </Link>
          </div>
        </section>
      ) : (
        <section className="rounded-xl bg-white shadow-sm border border-slate-200 p-6 max-w-md mx-auto space-y-4">
          <h2 className="font-semibold text-lg text-center">Join the pool</h2>
          <p className="text-sm text-slate-500 text-center">
            Just pick a username — no password. Use the same name on any device
            to get back to your predictions.
          </p>
          <form action={joinAction} className="flex gap-2">
            <input
              name="username"
              required
              maxLength={24}
              autoComplete="off"
              placeholder="Your name"
              className="flex-1 rounded-lg border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-emerald-700 text-white font-medium hover:bg-emerald-800"
            >
              Go
            </button>
          </form>
        </section>
      )}

      <section className="rounded-xl bg-white shadow-sm border border-slate-200 p-6 max-w-md mx-auto">
        <h2 className="font-semibold mb-3">How scoring works</h2>
        <ul className="space-y-1.5 text-sm text-slate-700">
          {RULES_TEXT.map((r) => (
            <li key={r} className="flex items-start gap-2">
              <span className="text-emerald-600">●</span>
              {r}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
