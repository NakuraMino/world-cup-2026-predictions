import Link from "next/link";
import { getCurrentUser } from "@/lib/session";
import { logoutAction } from "@/app/actions";

export async function Nav() {
  let user = null;
  try {
    user = await getCurrentUser();
  } catch {
    // DB not configured yet — show nav without a user.
  }

  return (
    <header className="bg-white border-b border-neutral-200 sticky top-0 z-10">
      <nav className="max-w-4xl mx-auto px-4 h-14 flex items-center gap-5">
        <Link href="/" className="font-semibold tracking-tight whitespace-nowrap">
          World Cup <span className="text-neutral-400">2026</span>
        </Link>
        <div className="flex items-center gap-4 text-sm text-neutral-500">
          <Link href="/predict" className="hover:text-neutral-900 transition-colors">
            Predict
          </Link>
          <Link href="/bracket" className="hover:text-neutral-900 transition-colors">
            Bracket
          </Link>
          <Link href="/picks" className="hover:text-neutral-900 transition-colors">
            Everyone
          </Link>
          <Link href="/leaderboard" className="hover:text-neutral-900 transition-colors">
            Leaderboard
          </Link>
        </div>
        <div className="ml-auto flex items-center gap-2 text-sm">
          {user ? (
            <>
              <span className="rounded-full bg-neutral-100 text-neutral-700 px-3 py-1 text-xs font-medium">
                {user.username}
              </span>
              <form action={logoutAction}>
                <button
                  type="submit"
                  className="text-neutral-400 hover:text-neutral-900 text-xs transition-colors"
                >
                  switch
                </button>
              </form>
            </>
          ) : (
            <Link
              href="/"
              className="text-neutral-500 hover:text-neutral-900 transition-colors"
            >
              join
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
}
