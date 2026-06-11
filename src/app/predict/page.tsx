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
        first, then come back to make your picks.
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
      home: { id: h.id, name: h.name, flag: h.flag ?? "" },
      away: { id: a.id, name: a.name, flag: a.flag ?? "" },
      locked: m.result !== null,
    };
  });

  const initialPicks: Record<number, "H" | "D" | "A"> = {};
  for (const p of preds) initialPicks[p.match_id] = p.pick;

  const myChampion = champs.find((c) => c.user_id === user.id)?.team_id ?? "";

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Your picks</h1>
        <p className="text-neutral-500 text-sm">
          Tap who you think wins each match (or a draw). Hit save when you&apos;re
          done — edit any time before kickoff.
        </p>
      </div>
      <PredictionForm
        matches={formMatches}
        teams={teams.map((t) => ({
          id: t.id,
          name: t.name,
          flag: t.flag ?? "",
          group: t.grp,
        }))}
        initialPicks={initialPicks}
        initialChampion={myChampion}
      />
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
