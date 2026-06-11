import Link from "next/link";
import { getCurrentUser } from "@/lib/session";
import { getTeams, getRankings, getBracketPicks } from "@/lib/db";
import { buildRoleMap } from "@/lib/bracket";
import { BracketForm } from "@/components/BracketForm";
import { isLocked } from "@/lib/lock";

export const dynamic = "force-dynamic";

export default async function BracketPage() {
  let user;
  try {
    user = await getCurrentUser();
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

  if (!user) {
    return (
      <Notice>
        Pick a username on the{" "}
        <Link href="/" className="underline">
          home page
        </Link>{" "}
        first.
      </Notice>
    );
  }

  const [teams, rankings, bracketPicks] = await Promise.all([
    getTeams(),
    getRankings(user.id),
    getBracketPicks(user.id),
  ]);

  const teamInfo: Record<string, { name: string; flag: string }> = {};
  for (const t of teams) teamInfo[t.id] = { name: t.name, flag: t.flag ?? "" };

  const roleMap = buildRoleMap(rankings);
  const initialPicks: Record<number, string> = {};
  for (const p of bracketPicks) initialPicks[p.match_id] = p.team_id;

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Your bracket</h1>
          <p className="text-neutral-500 text-sm">
            Seeded from your group rankings. Tap a winner in each match to
            advance them — all the way to your champion.
          </p>
        </div>
        <Link
          href="/predict"
          className="flex-none px-4 py-2 rounded-lg bg-white border border-neutral-300 text-sm font-medium hover:border-neutral-400 transition-colors"
        >
          ← Groups
        </Link>
      </div>
      <BracketForm
        roleMap={roleMap}
        teamInfo={teamInfo}
        initialPicks={initialPicks}
        locked={isLocked()}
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
