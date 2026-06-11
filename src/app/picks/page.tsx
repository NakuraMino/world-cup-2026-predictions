import Link from "next/link";
import {
  getAllUsers,
  getAllPredictions,
  getMatches,
  getTeams,
  getChampionPicks,
} from "@/lib/db";
import type { DbTeam, Outcome } from "@/lib/types";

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

  if (users.length === 0) return <Notice>No one has joined yet.</Notice>;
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

  const predMap = new Map<string, Outcome>();
  for (const p of predictions) predMap.set(`${p.user_id}:${p.match_id}`, p.pick);

  const championOf = new Map<string, string | null>();
  for (const c of champs) championOf.set(c.user_id, c.team_id);

  const groups = [...new Set(matches.map((m) => m.grp).filter(Boolean))].sort() as string[];

  // Label for an outcome relative to a match.
  const label = (o: Outcome, homeId: string, awayId: string) =>
    o === "H" ? homeId : o === "A" ? awayId : "Draw";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Everyone&apos;s picks</h1>
        <p className="text-neutral-500 text-sm">
          Who each player has winning. Green means they got it right.
        </p>
      </div>

      {/* Champions */}
      <div className="rounded-xl bg-white border border-neutral-200 p-4">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-2.5">
          🏆 Champion picks
        </h2>
        <div className="flex flex-wrap gap-2 text-sm">
          {users.map((u) => {
            const t = championOf.get(u.id);
            const tm = t ? team(t) : null;
            return (
              <span
                key={u.id}
                className="inline-flex items-center gap-1 rounded-full bg-neutral-100 px-3 py-1"
              >
                <span className="font-medium">{u.username}</span>
                <span className="text-neutral-400">·</span>
                {tm ? `${tm.flag} ${tm.name}` : "—"}
              </span>
            );
          })}
        </div>
      </div>

      {groups.map((g) => {
        const groupMatches = matches.filter((m) => m.grp === g);
        return (
          <div key={g} className="rounded-xl bg-white border border-neutral-200 overflow-hidden">
            <div className="px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-neutral-400 border-b border-neutral-100">
              Group {g}
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm whitespace-nowrap">
                <thead className="text-neutral-400">
                  <tr className="border-b border-neutral-100">
                    <th className="text-left font-medium px-3 py-2 sticky left-0 bg-white">
                      Match
                    </th>
                    <th className="px-3 py-2 font-medium">Winner</th>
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
                    const result = m.result;
                    return (
                      <tr key={m.id} className="border-b border-neutral-50 last:border-0">
                        <td className="px-3 py-2.5 sticky left-0 bg-white">
                          {h.flag} {h.id} <span className="text-neutral-300">v</span>{" "}
                          {a.id} {a.flag}
                        </td>
                        <td className="px-3 py-2.5 text-center font-medium">
                          {result ? label(result, h.id, a.id) : <span className="text-neutral-300">·</span>}
                        </td>
                        {users.map((u) => {
                          const pick = predMap.get(`${u.id}:${m.id}`);
                          if (!pick)
                            return (
                              <td key={u.id} className="px-3 py-2.5 text-center text-neutral-300">
                                –
                              </td>
                            );
                          const correct = result ? pick === result : null;
                          return (
                            <td
                              key={u.id}
                              className={`px-3 py-2.5 text-center ${
                                correct === true
                                  ? "text-emerald-600 font-medium"
                                  : correct === false
                                    ? "text-neutral-300"
                                    : "text-neutral-700"
                              }`}
                            >
                              {label(pick, h.id, a.id)}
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
    <div className="rounded-xl border border-neutral-200 bg-white p-6 text-neutral-700">
      {children}
    </div>
  );
}
