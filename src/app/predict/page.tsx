import Link from "next/link";
import { getCurrentUser } from "@/lib/session";
import {
  getMatches,
  getTeams,
  getPredictionsForUser,
  getChampionPicks,
} from "@/lib/db";
import { PredictionForm, type FormMatch } from "@/components/PredictionForm";
import type { DbTeam } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function PredictPage() {
  let user;
  try {
    user = await getCurrentUser();
  } catch {
    return (
      <Notice>
        The database isn&apos;t connected yet. Add your Supabase keys to{" "}
        <code>.env.local</code>, then seed from the{" "}
        <Link href="/results" className="underline">
          admin page
        </Link>
        .
      </Notice>
    );
  }

  if (!user) {
    return (
      <Notice>
        Pick a username on the{" "}
        <Link href="/" className="underline">
          home page
        </Link>{" "}
        first, then come back to make your predictions.
      </Notice>
    );
  }

  const [matches, teams, preds, champs] = await Promise.all([
    getMatches(),
    getTeams(),
    getPredictionsForUser(user.id),
    getChampionPicks(),
  ]);

  if (matches.length === 0) {
    return (
      <Notice>
        No fixtures loaded yet. An admin needs to run the seed from the{" "}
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

  const formMatches: FormMatch[] = matches.map((m) => {
    const h = team(m.home_team);
    const a = team(m.away_team);
    return {
      id: m.id,
      group: m.grp ?? "",
      date: m.kickoff ? m.kickoff.slice(0, 10) : "",
      home: { id: h.id, name: h.name, flag: h.flag ?? "" },
      away: { id: a.id, name: a.name, flag: a.flag ?? "" },
      locked: m.home_score !== null && m.away_score !== null,
    };
  });

  const initialPreds: Record<number, { home: number; away: number }> = {};
  for (const p of preds)
    initialPreds[p.match_id] = { home: p.home_score, away: p.away_score };

  const myChampion =
    champs.find((c) => c.user_id === user.id)?.team_id ?? "";

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Your predictions</h1>
        <p className="text-slate-500 text-sm">
          Enter a score for each match. Saved automatically when you hit save —
          edit any time before kickoff. Matches with a result are locked.
        </p>
      </div>
      <PredictionForm
        matches={formMatches}
        teams={teams.map((t) => ({ id: t.id, name: t.name, flag: t.flag ?? "", group: t.grp }))}
        initialPredictions={initialPreds}
        initialChampion={myChampion}
      />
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
