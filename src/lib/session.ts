import { cookies } from "next/headers";
import { getUserById } from "./db";
import type { DbUser } from "./types";

const USER_COOKIE = "wc_uid";
const ADMIN_COOKIE = "wc_admin";

// The current "logged in" user is just whoever this browser last joined as —
// remembered in a cookie. No password (friend-group honor system).
export async function getCurrentUser(): Promise<DbUser | null> {
  const store = await cookies();
  const id = store.get(USER_COOKIE)?.value;
  if (!id) return null;
  return getUserById(id);
}

export async function isAdmin(): Promise<boolean> {
  const store = await cookies();
  return store.get(ADMIN_COOKIE)?.value === "1";
}

export const COOKIES = { user: USER_COOKIE, admin: ADMIN_COOKIE };
