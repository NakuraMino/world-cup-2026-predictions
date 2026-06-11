import Link from "next/link";
import { getAllUsers, getAllPredictions, getMatches } from "@/lib/db";
import { isCorrect } from "@/lib/scoring";
import type { Outcome } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function LeaderboardPage() {
  let users, predictions, matches;
  try {
    [users, predictions, matches] = await Promise.all([
      getAllUsers(),
      getAllPredictions(),
      getMatches(),
    ]);
  } catch {
    return (
      <Notice>
        The database isn&apos;t connected yet. Set up Supabase, then seed from
        the{" "}
        <Link href="/results" className="underline">
          admin page
        </Link>
        .
      </Notice>
    );
  }

  // Played matches and their winners.
  const results = new Map<number, Outcome>();
  for (const m of matches) {
    if (m.result) results.set(m.id, m.result);
  }
  const playedCount = results.size;

  const rows = users
    .map((u) => {
      let correct = 0;
      let played = 0;
      for (const p of predictions) {
        if (p.user_id !== u.id) continue;
        const actual = results.get(p.match_id);
        if (!actual) continue;
        played++;
        if (isCorrect(p.pick, actual)) correct++;
      }
      return { user: u, correct, played };
    })
    .sort((a, b) => b.correct - a.correct || b.played - a.played);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Leaderboard</h1>
        <p className="text-neutral-500 text-sm">
          {playedCount === 0
            ? "No matches have a result yet — standings appear once games are played."
            : `${playedCount} match${playedCount === 1 ? "" : "es"} played so far.`}
        </p>
      </div>

      {users.length === 0 ? (
        <Notice>No one has joined yet. Be the first!</Notice>
      ) : (
        <div className="rounded-xl bg-white border border-neutral-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="text-neutral-400 border-b border-neutral-100">
              <tr>
                <th className="text-left font-medium px-4 py-2.5 w-10">#</th>
                <th className="text-left font-medium px-4 py-2.5">Player</th>
                <th className="text-right font-medium px-4 py-2.5">Played</th>
                <th className="text-right font-medium px-4 py-2.5">Correct</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {rows.map((r, i) => (
                <tr key={r.user.id} className={i === 0 && r.correct > 0 ? "bg-neutral-50" : ""}>
                  <td className="px-4 py-3 text-neutral-400">{i + 1}</td>
                  <td className="px-4 py-3 font-medium">
                    {i === 0 && r.correct > 0 ? "🥇 " : ""}
                    {r.user.username}
                  </td>
                  <td className="px-4 py-3 text-right text-neutral-400">
                    {r.played}
                  </td>
                  <td className="px-4 py-3 text-right font-semibold tabular-nums">
                    {r.correct}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function Notice({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-neutral-200 bg-white p-6 text-neutral-700">
      {children}
    </div>
  );
}
