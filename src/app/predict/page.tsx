import Link from "next/link";
import { getCurrentUser } from "@/lib/session";
import { getTeams, getRankings } from "@/lib/db";
import { RankForm } from "@/components/RankForm";
import { isLocked, lockLabel } from "@/lib/lock";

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

  const [teams, rankings] = await Promise.all([
    getTeams(),
    getRankings(user.id),
  ]);

  if (teams.length === 0) {
    return (
      <Notice>
        No teams loaded yet. An admin needs to run the seed from the{" "}
        <Link href="/results" className="underline">
          admin page
        </Link>
        .
      </Notice>
    );
  }

  const letters = [...new Set(teams.map((t) => t.grp))].sort();
  const groups = letters.map((letter) => ({
    letter,
    teams: teams
      .filter((t) => t.grp === letter)
      .map((t) => ({ id: t.id, name: t.name, flag: t.flag ?? "" })),
  }));

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Group predictions
          </h1>
          <p className="text-neutral-500 text-sm">
            Tap the teams in the order you think each group finishes. The top 2
            advance; order the 3rd-place teams for the last 8 spots.
          </p>
          {!isLocked() && (
            <p className="text-neutral-400 text-xs mt-1">
              Picks lock at kickoff — {lockLabel()}
            </p>
          )}
        </div>
        <Link
          href="/bracket"
          className="flex-none px-4 py-2 rounded-lg bg-white border border-neutral-300 text-sm font-medium hover:border-neutral-400 transition-colors"
        >
          Bracket →
        </Link>
      </div>
      <RankForm groups={groups} initialRankings={rankings} locked={isLocked()} />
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
