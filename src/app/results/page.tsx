import { isAdmin } from "@/lib/session";
import { adminLoginAction } from "@/app/actions";
import { getMatches, getTeams } from "@/lib/db";
import { ResultsForm, type ResultMatch } from "@/components/ResultsForm";
import { SeedButton } from "@/components/SeedButton";
import type { DbTeam } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function ResultsPage() {
  const admin = await isAdmin();

  if (!admin) {
    return (
      <div className="max-w-md mx-auto rounded-xl bg-white border border-slate-200 p-6 space-y-4">
        <h1 className="text-xl font-bold">Admin — enter results</h1>
        <p className="text-sm text-slate-500">
          Enter the admin code to record match results and seed fixtures. The
          code is the <code>ADMIN_CODE</code> value from your environment.
        </p>
        <form action={adminLoginAction} className="flex gap-2">
          <input
            name="code"
            type="password"
            placeholder="Admin code"
            className="flex-1 rounded-lg border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-emerald-700 text-white font-medium hover:bg-emerald-800"
          >
            Enter
          </button>
        </form>
      </div>
    );
  }

  let matches, teams;
  try {
    [matches, teams] = await Promise.all([getMatches(), getTeams()]);
  } catch {
    return (
      <div className="rounded-lg border border-amber-300 bg-amber-50 p-6 text-amber-900">
        Database not connected. Add <code>SUPABASE_URL</code> and{" "}
        <code>SUPABASE_SERVICE_ROLE_KEY</code> to <code>.env.local</code> and
        reload.
      </div>
    );
  }

  const teamMap = new Map(teams.map((t) => [t.id, t]));
  const team = (id: string | null): DbTeam =>
    (id && teamMap.get(id)) || { id: id ?? "?", name: id ?? "TBD", grp: "", flag: "" };

  const resultMatches: ResultMatch[] = matches.map((m) => {
    const h = team(m.home_team);
    const a = team(m.away_team);
    return {
      id: m.id,
      group: m.grp ?? "",
      home: `${h.flag} ${h.name}`,
      away: `${a.name} ${a.flag}`,
      homeScore: m.home_score,
      awayScore: m.away_score,
    };
  });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold">Admin — results</h1>
        <p className="text-slate-500 text-sm">
          Enter the real score after each match. Leaderboards update instantly.
        </p>
      </div>

      {matches.length === 0 ? (
        <div className="rounded-xl bg-white border border-slate-200 p-6 space-y-3">
          <p className="text-slate-700">
            No fixtures in the database yet. Load the 48 teams and 72 group
            matches:
          </p>
          <SeedButton />
        </div>
      ) : (
        <ResultsForm matches={resultMatches} />
      )}
    </div>
  );
}
