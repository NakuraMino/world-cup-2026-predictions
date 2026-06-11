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
  DbActualStanding,
  DbActualResult,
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

// --- actual results (admin) ---

export async function getActualStandings(): Promise<DbActualStanding[]> {
  // Resilient: returns [] if the table doesn't exist yet (migration not run).
  try {
    return await sbGet<DbActualStanding>("actual_standings?select=*");
  } catch {
    return [];
  }
}

export async function saveActualStandings(
  rows: { grp: string; team_id: string; pos: number }[]
): Promise<void> {
  await sbDelete("actual_standings", "grp=neq.__none__"); // clear all
  if (rows.length > 0) await sbInsert("actual_standings", rows);
}

export async function getActualResults(): Promise<DbActualResult[]> {
  try {
    return await sbGet<DbActualResult>("actual_results?select=*");
  } catch {
    return [];
  }
}

export async function saveActualRound(
  round: string,
  teamIds: string[]
): Promise<void> {
  await sbDelete("actual_results", `round=eq.${encodeURIComponent(round)}`);
  if (teamIds.length > 0)
    await sbInsert(
      "actual_results",
      teamIds.map((team_id) => ({ round, team_id }))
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
