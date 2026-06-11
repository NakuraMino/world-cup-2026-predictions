"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import * as db from "@/lib/db";
import { getCurrentUser, isAdmin, COOKIES } from "@/lib/session";
import type { Outcome } from "@/lib/types";

const YEAR = 60 * 60 * 24 * 365;

export async function joinAction(formData: FormData) {
  const username = String(formData.get("username") ?? "").trim();
  if (!username) return;
  const user = await db.getOrCreateUser(username);
  const store = await cookies();
  store.set(COOKIES.user, user.id, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: YEAR,
  });
  redirect("/predict");
}

export async function logoutAction() {
  const store = await cookies();
  store.delete(COOKIES.user);
  redirect("/");
}

function refreshShared() {
  revalidatePath("/predict");
  revalidatePath("/picks");
  revalidatePath("/leaderboard");
}

export async function savePredictionsAction(
  entries: { matchId: number; pick: Outcome }[],
  championTeam: string | null
) {
  const user = await getCurrentUser();
  if (!user) throw new Error("Join with a username first.");
  await db.savePredictions(user.id, entries);
  await db.setChampionPick(user.id, championTeam);
  refreshShared();
}

// --- admin (result entry) ---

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

export async function saveResultAction(
  matchId: number,
  result: Outcome | null
) {
  if (!(await isAdmin())) throw new Error("Admin only.");
  await db.setResult(matchId, result);
  revalidatePath("/results");
  refreshShared();
}

export async function seedAction() {
  if (!(await isAdmin())) throw new Error("Admin only.");
  const res = await db.seedTeamsAndFixtures();
  revalidatePath("/");
  revalidatePath("/predict");
  return res;
}
