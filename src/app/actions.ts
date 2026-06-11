"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import * as db from "@/lib/db";
import { getCurrentUser, isAdmin, COOKIES } from "@/lib/session";
import { isLocked } from "@/lib/lock";

const YEAR = 60 * 60 * 24 * 365;

async function signIn(userId: string) {
  const store = await cookies();
  store.set(COOKIES.user, userId, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: YEAR,
  });
}

export async function joinAction(formData: FormData) {
  const username = String(formData.get("username") ?? "").trim();
  if (!username) return;
  // If the name is taken, don't silently log in as them — ask the person to
  // confirm it's really them (prevents two different people sharing a name).
  const existing = await db.getUserByUsername(username);
  if (existing) {
    redirect(`/?taken=${encodeURIComponent(username)}`);
  }
  const user = await db.createUser(username);
  await signIn(user.id);
  redirect("/predict");
}

// "Yes, that's me" — claim an existing name and edit its predictions.
export async function confirmJoinAction(formData: FormData) {
  const username = String(formData.get("username") ?? "").trim();
  if (!username) return;
  const existing = await db.getUserByUsername(username);
  const user = existing ?? (await db.createUser(username));
  await signIn(user.id);
  redirect("/predict");
}

export async function logoutAction() {
  const store = await cookies();
  store.delete(COOKIES.user);
  redirect("/");
}

function refreshShared() {
  revalidatePath("/predict");
  revalidatePath("/bracket");
  revalidatePath("/picks");
  revalidatePath("/leaderboard");
}

export async function saveRankingsAction(
  rows: { scope: string; team_id: string; pos: number }[]
) {
  const user = await getCurrentUser();
  if (!user) throw new Error("Join with a username first.");
  if (isLocked()) throw new Error("Predictions are locked — kickoff has passed.");
  await db.saveRankings(user.id, rows);
  refreshShared();
}

export async function saveBracketAction(
  rows: { match_id: number; team_id: string }[]
) {
  const user = await getCurrentUser();
  if (!user) throw new Error("Join with a username first.");
  if (isLocked()) throw new Error("Predictions are locked — kickoff has passed.");
  await db.saveBracketPicks(user.id, rows);
  refreshShared();
}

// --- admin ---

export async function adminLoginAction(formData: FormData) {
  const code = String(formData.get("code") ?? "");
  const expected = process.env.ADMIN_CODE;
  if (expected && code === expected) {
    const store = await cookies();
    store.set(COOKIES.admin, "1", {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: YEAR,
    });
  }
  redirect("/results");
}

export async function seedAction() {
  if (!(await isAdmin())) throw new Error("Admin only.");
  const res = await db.seedTeamsAndFixtures();
  revalidatePath("/");
  revalidatePath("/predict");
  return res;
}

export async function saveActualStandingsAction(
  rows: { grp: string; team_id: string; pos: number }[]
) {
  if (!(await isAdmin())) throw new Error("Admin only.");
  await db.saveActualStandings(rows);
  revalidatePath("/leaderboard");
  revalidatePath("/results");
}

export async function saveActualRoundAction(round: string, teamIds: string[]) {
  if (!(await isAdmin())) throw new Error("Admin only.");
  await db.saveActualRound(round, teamIds);
  revalidatePath("/leaderboard");
  revalidatePath("/results");
}
