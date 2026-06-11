"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import * as db from "@/lib/db";
import { getCurrentUser, isAdmin, COOKIES } from "@/lib/session";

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
  revalidatePath("/bracket");
  revalidatePath("/picks");
  revalidatePath("/leaderboard");
}

export async function saveRankingsAction(
  rows: { scope: string; team_id: string; pos: number }[]
) {
  const user = await getCurrentUser();
  if (!user) throw new Error("Join with a username first.");
  await db.saveRankings(user.id, rows);
  refreshShared();
}

export async function saveBracketAction(
  rows: { match_id: number; team_id: string }[]
) {
  const user = await getCurrentUser();
  if (!user) throw new Error("Join with a username first.");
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
