// Server-only data access over Supabase's REST API. Never import from a
// client component.
import { sbGet, sbInsert, sbDelete } from "./supabase";
import { TEAMS, GROUP_FIXTURES } from "@/data/fixtures";
import type {
  DbTeam,
  DbMatch,
  DbUser,
  DbRanking,
  DbBracketPick,
} from "./types";

export async function getTeams(): Promise<DbTeam[]> {
  return sbGet<DbTeam>("teams?select=*&order=grp.asc,name.asc");
}

export async function getMatches(): Promise<DbMatch[]> {
  return sbGet<DbMatch>("matches?select=*&order=id.asc");
}

// Case-insensitive lookup; null if the name isn't taken yet.
export async function getUserByUsername(
  username: string
): Promise<DbUser | null> {
  const clean = username.trim();
  const rows = await sbGet<DbUser>(
    `users?select=*&username=ilike.${encodeURIComponent(clean)}&limit=1`
  );
  return rows[0] ?? null;
}

export async function createUser(username: string): Promise<DbUser> {
  const created = await sbInsert<DbUser>(
    "users",
    { username: username.trim() },
    { returning: true }
  );
  return created[0];
}

export async function getUserById(id: string): Promise<DbUser | null> {
  const rows = await sbGet<DbUser>(
    `users?select=*&id=eq.${encodeURIComponent(id)}&limit=1`
  );
  return rows[0] ?? null;
}

export async function getAllUsers(): Promise<DbUser[]> {
  return sbGet<DbUser>("users?select=*&order=username.asc");
}

// --- rankings (group order + 3rd-place order) ---

export async function getRankings(userId: string): Promise<DbRanking[]> {
  return sbGet<DbRanking>(
    `rankings?select=*&user_id=eq.${encodeURIComponent(userId)}`
  );
}

export async function getAllRankings(): Promise<DbRanking[]> {
  return sbGet<DbRanking>("rankings?select=*");
}

export async function saveRankings(
  userId: string,
  rows: { scope: string; team_id: string; pos: number }[]
): Promise<void> {
  await sbDelete("rankings", `user_id=eq.${encodeURIComponent(userId)}`);
  if (rows.length === 0) return;
  await sbInsert(
    "rankings",
    rows.map((r) => ({ user_id: userId, ...r }))
  );
}

// --- bracket (knockout winner picks) ---

export async function getBracketPicks(userId: string): Promise<DbBracketPick[]> {
  return sbGet<DbBracketPick>(
    `bracket_picks?select=*&user_id=eq.${encodeURIComponent(userId)}`
  );
}

export async function getAllBracketPicks(): Promise<DbBracketPick[]> {
  return sbGet<DbBracketPick>("bracket_picks?select=*");
}

export async function saveBracketPicks(
  userId: string,
  rows: { match_id: number; team_id: string }[]
): Promise<void> {
  await sbDelete("bracket_picks", `user_id=eq.${encodeURIComponent(userId)}`);
  if (rows.length === 0) return;
  await sbInsert(
    "bracket_picks",
    rows.map((r) => ({ user_id: userId, ...r }))
  );
}

// --- seeding ---

// Loads the verified teams + group fixtures. Safe to run repeatedly — existing
// rows are left untouched.
export async function seedTeamsAndFixtures(): Promise<{
  teams: number;
  matches: number;
}> {
  const teamRows = TEAMS.map((t) => ({
    id: t.id,
    name: t.name,
    grp: t.group,
    flag: t.flag,
  }));
  await sbInsert("teams", teamRows, { onConflict: "ignore", conflict: "id" });

  const matchRows = GROUP_FIXTURES.map((f) => ({
    id: f.id,
    stage: "group",
    grp: f.group,
    kickoff: `${f.date}T00:00:00Z`,
    home_team: f.home,
    away_team: f.away,
  }));
  await sbInsert("matches", matchRows, { onConflict: "ignore", conflict: "id" });

  return { teams: teamRows.length, matches: matchRows.length };
}
