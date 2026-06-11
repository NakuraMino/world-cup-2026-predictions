import Link from "next/link";
import {
  getAllUsers,
  getAllRankings,
  getAllBracketPicks,
  getTeams,
  getActualStandings,
  getActualResults,
} from "@/lib/db";
import { KO_MATCHES, FINAL_MATCH_ID } from "@/lib/bracket";
import { scoreUser } from "@/lib/scoring";

export const dynamic = "force-dynamic";

const TOTAL_GROUPS = 12;
const TOTAL_KO = KO_MATCHES.length;
const GROUP_LETTERS = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L"];

export default async function LeaderboardPage() {
  let users, rankings, brackets, teams, actualStandings, actualResults;
  try {
    [users, rankings, brackets, teams, actualStandings, actualResults] =
      await Promise.all([
        getAllUsers(),
        getAllRankings(),
        getAllBracketPicks(),
        getTeams(),
        getActualStandings(),
        getActualResults(),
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

  const flagOf = new Map(teams.map((t) => [t.id, t.flag ?? ""]));
  const nameOf = new Map(teams.map((t) => [t.id, t.name]));
  const championOf = (uid: string) =>
    brackets.find((b) => b.user_id === uid && b.match_id === FINAL_MATCH_ID)
      ?.team_id ?? null;

  const scoringStarted =
    actualStandings.length > 0 || actualResults.length > 0;

  if (users.length === 0) {
    return (
      <Page>
        <Notice>No one has joined yet. Be the first!</Notice>
      </Page>
    );
  }

  // --- scoring mode ---
  if (scoringStarted) {
    const rows = users
      .map((u) => {
        const s = scoreUser(
          rankings.filter((r) => r.user_id === u.id),
          brackets.filter((b) => b.user_id === u.id),
          actualStandings,
          actualResults
        );
        return { user: u, ...s };
      })
      .sort((a, b) => b.total - a.total || a.user.username.localeCompare(b.user.username));

    return (
      <Page>
        <p className="text-neutral-500 text-sm -mt-3">
          Updates as results are entered.
        </p>
        <div className="rounded-xl bg-white border border-neutral-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="text-neutral-400 border-b border-neutral-100">
              <tr>
                <th className="text-left font-medium px-4 py-2.5 w-10">#</th>
                <th className="text-left font-medium px-4 py-2.5">Player</th>
                <th className="text-right font-medium px-4 py-2.5">Groups</th>
                <th className="text-right font-medium px-4 py-2.5">Knockout</th>
                <th className="text-right font-medium px-4 py-2.5">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {rows.map((r, i) => (
                <tr key={r.user.id} className={i === 0 && r.total > 0 ? "bg-neutral-50" : ""}>
                  <td className="px-4 py-3 text-neutral-400">{i + 1}</td>
                  <td className="px-4 py-3 font-medium">
                    {i === 0 && r.total > 0 ? "🥇 " : ""}
                    {r.user.username}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-neutral-500">{r.group}</td>
                  <td className="px-4 py-3 text-right tabular-nums text-neutral-500">{r.knockout}</td>
                  <td className="px-4 py-3 text-right tabular-nums font-semibold">{r.total}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Page>
    );
  }

  // --- pre-tournament: pick completeness ---
  const rows = users
    .map((u) => {
      const mine = rankings.filter((r) => r.user_id === u.id);
      const groupsRanked = GROUP_LETTERS.filter(
        (g) => mine.filter((r) => r.scope === g).length === 4
      ).length;
      const koPicks = brackets.filter((b) => b.user_id === u.id).length;
      const champion = championOf(u.id);
      const done = groupsRanked === TOTAL_GROUPS && koPicks === TOTAL_KO;
      return { user: u, groupsRanked, koPicks, champion, done };
    })
    .sort(
      (a, b) =>
        b.groupsRanked + b.koPicks - (a.groupsRanked + a.koPicks) ||
        a.user.username.localeCompare(b.user.username)
    );

  return (
    <Page>
      <p className="text-neutral-500 text-sm -mt-3">
        Scoring starts once games are played. For now — who&apos;s locked in
        their predictions.
      </p>
      <div className="rounded-xl bg-white border border-neutral-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="text-neutral-400 border-b border-neutral-100">
            <tr>
              <th className="text-left font-medium px-4 py-2.5">Player</th>
              <th className="text-right font-medium px-4 py-2.5">Groups</th>
              <th className="text-right font-medium px-4 py-2.5">Bracket</th>
              <th className="text-left font-medium px-4 py-2.5 pl-6">Champion</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {rows.map((r) => (
              <tr key={r.user.id}>
                <td className="px-4 py-3 font-medium">
                  {r.done ? "✅ " : ""}
                  {r.user.username}
                </td>
                <td className="px-4 py-3 text-right tabular-nums text-neutral-500">
                  {r.groupsRanked}/{TOTAL_GROUPS}
                </td>
                <td className="px-4 py-3 text-right tabular-nums text-neutral-500">
                  {r.koPicks}/{TOTAL_KO}
                </td>
                <td className="px-4 py-3 pl-6">
                  {r.champion ? (
                    <>
                      {flagOf.get(r.champion)} {nameOf.get(r.champion)}
                    </>
                  ) : (
                    <span className="text-neutral-300">—</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Page>
  );
}

function Page({ children }: { children: React.ReactNode }) {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold tracking-tight">Leaderboard</h1>
      {children}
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
