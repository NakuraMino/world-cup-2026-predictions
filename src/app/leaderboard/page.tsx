import Link from "next/link";
import { getAllUsers, getAllPredictions, getMatches } from "@/lib/db";
import { scorePrediction, POINTS } from "@/lib/scoring";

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

  // Actual results keyed by match id (only matches that have been played).
  const results = new Map<number, { home: number; away: number }>();
  for (const m of matches) {
    if (m.home_score !== null && m.away_score !== null) {
      results.set(m.id, { home: m.home_score, away: m.away_score });
    }
  }

  const playedCount = results.size;

  const rows = users
    .map((u) => {
      let points = 0;
      let exact = 0;
      let scored = 0;
      for (const p of predictions) {
        if (p.user_id !== u.id) continue;
        const actual = results.get(p.match_id);
        if (!actual) continue;
        scored++;
        const pts = scorePrediction(
          { home_score: p.home_score, away_score: p.away_score },
          { home_score: actual.home, away_score: actual.away }
        );
        points += pts;
        if (pts === POINTS.exact) exact++;
      }
      return { user: u, points, exact, scored };
    })
    .sort((a, b) => b.points - a.points || b.exact - a.exact);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Leaderboard</h1>
        <p className="text-slate-500 text-sm">
          {playedCount === 0
            ? "No matches have a result yet — scores appear here once games are played."
            : `Based on ${playedCount} played match${playedCount === 1 ? "" : "es"} so far.`}
        </p>
      </div>

      {users.length === 0 ? (
        <Notice>No one has joined yet. Be the first!</Notice>
      ) : (
        <div className="rounded-xl bg-white border border-slate-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-100 text-slate-600">
              <tr>
                <th className="text-left px-4 py-2 w-12">#</th>
                <th className="text-left px-4 py-2">Player</th>
                <th className="text-right px-4 py-2">Exact</th>
                <th className="text-right px-4 py-2">Scored</th>
                <th className="text-right px-4 py-2 font-bold">Points</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((r, i) => (
                <tr key={r.user.id} className={i === 0 && r.points > 0 ? "bg-emerald-50" : ""}>
                  <td className="px-4 py-2.5 text-slate-400">{i + 1}</td>
                  <td className="px-4 py-2.5 font-medium">
                    {i === 0 && r.points > 0 ? "🥇 " : ""}
                    {r.user.username}
                  </td>
                  <td className="px-4 py-2.5 text-right text-slate-500">{r.exact}</td>
                  <td className="px-4 py-2.5 text-right text-slate-500">{r.scored}</td>
                  <td className="px-4 py-2.5 text-right font-bold">{r.points}</td>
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
    <div className="rounded-lg border border-slate-200 bg-white p-6 text-slate-700">
      {children}
    </div>
  );
}
