import Link from "next/link";
import {
  getAllUsers,
  getAllPredictions,
  getMatches,
  getTeams,
  getChampionPicks,
} from "@/lib/db";
import { scorePrediction } from "@/lib/scoring";
import type { DbTeam } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function PicksPage() {
  let users, predictions, matches, teams, champs;
  try {
    [users, predictions, matches, teams, champs] = await Promise.all([
      getAllUsers(),
      getAllPredictions(),
      getMatches(),
      getTeams(),
      getChampionPicks(),
    ]);
  } catch {
    return (
      <Notice>
        The database isn&apos;t connected yet. Set up Supabase and seed from the{" "}
        <Link href="/results" className="underline">
          admin page
        </Link>
        .
      </Notice>
    );
  }

  if (users.length === 0) {
    return <Notice>No one has joined yet.</Notice>;
  }
  if (matches.length === 0) {
    return (
      <Notice>
        No fixtures loaded yet — seed them from the{" "}
        <Link href="/results" className="underline">
          admin page
        </Link>
        .
      </Notice>
    );
  }

  const teamMap = new Map(teams.map((t) => [t.id, t]));
  const team = (id: string | null): DbTeam =>
    (id && teamMap.get(id)) || { id: id ?? "?", name: id ?? "TBD", grp: "", flag: "" };

  const predMap = new Map<string, { home: number; away: number }>();
  for (const p of predictions)
    predMap.set(`${p.user_id}:${p.match_id}`, {
      home: p.home_score,
      away: p.away_score,
    });

  const championOf = new Map<string, string | null>();
  for (const c of champs) championOf.set(c.user_id, c.team_id);

  const groups = [...new Set(matches.map((m) => m.grp).filter(Boolean))].sort() as string[];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Everyone&apos;s picks</h1>
        <p className="text-slate-500 text-sm">
          Compare predictions side by side. Numbers in green are points earned
          once a match has a result.
        </p>
      </div>

      {/* Champions */}
      <div className="rounded-xl bg-white border border-slate-200 p-4">
        <h2 className="font-semibold mb-2 text-sm">🏆 Champion picks</h2>
        <div className="flex flex-wrap gap-2 text-sm">
          {users.map((u) => {
            const t = championOf.get(u.id);
            const tm = t ? team(t) : null;
            return (
              <span
                key={u.id}
                className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1"
              >
                <span className="font-medium">{u.username}:</span>{" "}
                {tm ? `${tm.flag} ${tm.name}` : "—"}
              </span>
            );
          })}
        </div>
      </div>

      {groups.map((g) => {
        const groupMatches = matches.filter((m) => m.grp === g);
        return (
          <div key={g} className="rounded-xl bg-white border border-slate-200 overflow-hidden">
            <div className="bg-slate-100 px-4 py-2 font-semibold text-sm">
              Group {g}
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm whitespace-nowrap">
                <thead className="text-slate-500">
                  <tr className="border-b border-slate-100">
                    <th className="text-left font-medium px-3 py-2 sticky left-0 bg-white">
                      Match
                    </th>
                    <th className="px-3 py-2 font-medium">Result</th>
                    {users.map((u) => (
                      <th key={u.id} className="px-3 py-2 font-medium text-center">
                        {u.username}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {groupMatches.map((m) => {
                    const h = team(m.home_team);
                    const a = team(m.away_team);
                    const hasResult =
                      m.home_score !== null && m.away_score !== null;
                    const actual = hasResult
                      ? { home: m.home_score!, away: m.away_score! }
                      : null;
                    return (
                      <tr key={m.id} className="border-b border-slate-50">
                        <td className="px-3 py-2 sticky left-0 bg-white">
                          {h.flag} {h.id} <span className="text-slate-300">v</span>{" "}
                          {a.id} {a.flag}
                        </td>
                        <td className="px-3 py-2 text-center font-semibold">
                          {actual ? `${actual.home}–${actual.away}` : "·"}
                        </td>
                        {users.map((u) => {
                          const p = predMap.get(`${u.id}:${m.id}`);
                          if (!p)
                            return (
                              <td key={u.id} className="px-3 py-2 text-center text-slate-300">
                                –
                              </td>
                            );
                          const pts = actual
                            ? scorePrediction(
                                { home_score: p.home, away_score: p.away },
                                { home_score: actual.home, away_score: actual.away }
                              )
                            : null;
                          return (
                            <td key={u.id} className="px-3 py-2 text-center">
                              {p.home}–{p.away}
                              {pts !== null && (
                                <span
                                  className={`ml-1 text-xs font-semibold ${
                                    pts > 0 ? "text-emerald-600" : "text-slate-300"
                                  }`}
                                >
                                  +{pts}
                                </span>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        );
      })}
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
