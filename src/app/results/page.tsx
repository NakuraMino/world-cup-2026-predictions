import { isAdmin } from "@/lib/session";
import { adminLoginAction } from "@/app/actions";
import { getTeams } from "@/lib/db";
import { SeedButton } from "@/components/SeedButton";

export const dynamic = "force-dynamic";

export default async function ResultsPage() {
  const admin = await isAdmin();

  if (!admin) {
    return (
      <div className="max-w-md mx-auto rounded-xl bg-white border border-neutral-200 p-6 space-y-4">
        <h1 className="text-xl font-semibold">Admin</h1>
        <p className="text-sm text-neutral-500">
          Enter the admin code to load fixtures (and, once the tournament
          starts, record results). It&apos;s the <code>ADMIN_CODE</code> value
          from your environment.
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

  let teams;
  try {
    teams = await getTeams();
  } catch {
    return (
      <div className="rounded-xl border border-amber-300 bg-amber-50 p-6 text-amber-900">
        Database not connected. Add <code>SUPABASE_URL</code> and{" "}
        <code>SUPABASE_SERVICE_ROLE_KEY</code> to <code>.env.local</code> and
        reload.
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Admin</h1>
        <p className="text-neutral-500 text-sm">
          Load the teams and fixtures so everyone can start predicting.
        </p>
      </div>

      <div className="rounded-xl bg-white border border-neutral-200 p-6 space-y-3">
        {teams.length === 0 ? (
          <>
            <p className="text-neutral-700">
              No teams loaded yet. Load the 48 teams and group fixtures:
            </p>
            <SeedButton />
          </>
        ) : (
          <p className="text-neutral-700">
            ✅ {teams.length} teams loaded. Recording actual results (group
            standings &amp; knockout outcomes) will appear here once games kick
            off.
          </p>
        )}
      </div>
    </div>
  );
}
