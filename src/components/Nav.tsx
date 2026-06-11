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
    <header className="bg-emerald-800 text-white">
      <nav className="max-w-5xl mx-auto px-4 h-14 flex items-center gap-4">
        <Link href="/" className="font-bold whitespace-nowrap">
          ⚽ WC 2026 Pool
        </Link>
        <div className="flex items-center gap-3 text-sm ml-2">
          <Link href="/predict" className="hover:underline">
            Predict
          </Link>
          <Link href="/picks" className="hover:underline">
            Everyone
          </Link>
          <Link href="/leaderboard" className="hover:underline">
            Leaderboard
          </Link>
        </div>
        <div className="ml-auto flex items-center gap-3 text-sm">
          {user ? (
            <>
              <span className="text-emerald-200">
                {user.username}
              </span>
              <form action={logoutAction}>
                <button
                  type="submit"
                  className="text-emerald-200 hover:text-white hover:underline"
                >
                  switch
                </button>
              </form>
            </>
          ) : (
            <Link href="/" className="text-emerald-200 hover:text-white">
              join
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
}
