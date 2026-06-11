import Link from "next/link";
import {
  getAllUsers,
  getAllRankings,
  getAllBracketPicks,
  getTeams,
} from "@/lib/db";
import { FINAL_MATCH_ID } from "@/lib/bracket";

export const dynamic = "force-dynamic";

export default async function PicksPage() {
  let users, rankings, brackets, teams;
  try {
    [users, rankings, brackets, teams] = await Promise.all([
      getAllUsers(),
      getAllRankings(),
      getAllBracketPicks(),
      getTeams(),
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

  const codeOf = new Map(teams.map((t) => [t.id, t.id]));
  const flagOf = new Map(teams.map((t) => [t.id, t.flag ?? ""]));
  const nameOf = new Map(teams.map((t) => [t.id, t.name]));
  const letters = [...new Set(teams.map((t) => t.grp))].sort();

  // user → group → ordered team ids
  const orderFor = (userId: string, scope: string) =>
    rankings
      .filter((r) => r.user_id === userId && r.scope === scope)
      .sort((a, b) => a.pos - b.pos)
      .map((r) => r.team_id);

  const championOf = (userId: string) =>
    brackets.find(
      (b) => b.user_id === userId && b.match_id === FINAL_MATCH_ID
    )?.team_id ?? null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Everyone&apos;s picks</h1>
        <p className="text-neutral-500 text-sm">
          Each player&apos;s predicted group order and their champion.
        </p>
      </div>

      {/* Champions */}
      <div className="rounded-xl bg-white border border-neutral-200 p-4">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-2.5">
          🏆 Champions
        </h2>
        <div className="flex flex-wrap gap-2 text-sm">
          {users.map((u) => {
            const c = championOf(u.id);
            return (
              <span
                key={u.id}
                className="inline-flex items-center gap-1 rounded-full bg-neutral-100 px-3 py-1"
              >
                <span className="font-medium">{u.username}</span>
                <span className="text-neutral-400">·</span>
                {c ? `${flagOf.get(c) ?? ""} ${nameOf.get(c) ?? c}` : "—"}
              </span>
            );
          })}
        </div>
      </div>

      {/* Group orders */}
      {letters.map((g) => (
        <div key={g} className="rounded-xl bg-white border border-neutral-200 overflow-hidden">
          <div className="px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-neutral-400 border-b border-neutral-100">
            Group {g}
          </div>
          <ul className="divide-y divide-neutral-100">
            {users.map((u) => {
              const ord = orderFor(u.id, g);
              return (
                <li
                  key={u.id}
                  className="px-4 py-2.5 flex items-baseline gap-3 text-sm"
                >
                  <span className="w-28 flex-none font-medium truncate">
                    {u.username}
                  </span>
                  <span className="text-neutral-600">
                    {ord.length === 0 ? (
                      <span className="text-neutral-300">no pick yet</span>
                    ) : (
                      ord.map((id, i) => (
                        <span key={id}>
                          {i > 0 && <span className="text-neutral-300"> › </span>}
                          <span className={i < 2 ? "font-medium text-neutral-900" : ""}>
                            {flagOf.get(id)} {codeOf.get(id)}
                          </span>
                        </span>
                      ))
                    )}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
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
