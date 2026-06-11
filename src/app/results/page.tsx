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
      <div className="max-w-md mx-auto rounded-xl bg-white border border-neutral-200 p-6 space-y-4">
        <h1 className="text-xl font-semibold">Admin — enter results</h1>
        <p className="text-sm text-neutral-500">
          Enter the admin code to record match results and seed fixtures. It&apos;s
          the <code>ADMIN_CODE</code> value from your environment.
        </p>
        <form action={adminLoginAction} className="flex gap-2">
          <input
            name="code"
            type="password"
            placeholder="Admin code"
            className="flex-1 rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:outline-none focus:border-neutral-400"
          />
          <button
            type="submit"
            className="px-5 py-2 rounded-lg bg-neutral-900 text-white text-sm font-medium hover:bg-neutral-700 transition-colors"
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
      <div className="rounded-xl border border-amber-300 bg-amber-50 p-6 text-amber-900">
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
      home: { name: h.name, flag: h.flag ?? "" },
      away: { name: a.name, flag: a.flag ?? "" },
      result: m.result,
    };
  });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Results</h1>
        <p className="text-neutral-500 text-sm">
          Tap the actual winner of each match. The leaderboard updates instantly.
        </p>
      </div>

      {matches.length === 0 ? (
        <div className="rounded-xl bg-white border border-neutral-200 p-6 space-y-3">
          <p className="text-neutral-700">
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
