// Server-only data access over Supabase's REST API. Never import from a
// client component.
import { sbGet, sbInsert, sbPatch } from "./supabase";
import { TEAMS, GROUP_FIXTURES } from "@/data/fixtures";
import type {
  DbTeam,
  DbMatch,
  DbUser,
  DbPrediction,
  DbChampionPick,
} from "./types";

export async function getTeams(): Promise<DbTeam[]> {
  return sbGet<DbTeam>("teams?select=*&order=grp.asc,name.asc");
}

export async function getMatches(): Promise<DbMatch[]> {
  return sbGet<DbMatch>("matches?select=*&order=id.asc");
}

export async function getOrCreateUser(username: string): Promise<DbUser> {
  const clean = username.trim();
  const existing = await sbGet<DbUser>(
    `users?select=*&username=ilike.${encodeURIComponent(clean)}&limit=1`
  );
  if (existing.length > 0) return existing[0];

  const created = await sbInsert<DbUser>(
    "users",
    { username: clean },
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

export async function getPredictionsForUser(
  userId: string
): Promise<DbPrediction[]> {
  return sbGet<DbPrediction>(
    `predictions?select=*&user_id=eq.${encodeURIComponent(userId)}`
  );
}

export async function getAllPredictions(): Promise<DbPrediction[]> {
  return sbGet<DbPrediction>("predictions?select=*");
}

export async function savePredictions(
  userId: string,
  entries: { matchId: number; home: number; away: number }[]
): Promise<void> {
  if (entries.length === 0) return;
  const now = new Date().toISOString();
  const rows = entries.map((e) => ({
    user_id: userId,
    match_id: e.matchId,
    home_score: e.home,
    away_score: e.away,
    updated_at: now,
  }));
  await sbInsert("predictions", rows, {
    onConflict: "merge",
    conflict: "user_id,match_id",
  });
}

export async function getChampionPicks(): Promise<DbChampionPick[]> {
  return sbGet<DbChampionPick>("champion_picks?select=*");
}

export async function setChampionPick(
  userId: string,
  teamId: string | null
): Promise<void> {
  await sbInsert(
    "champion_picks",
    { user_id: userId, team_id: teamId },
    { onConflict: "merge", conflict: "user_id" }
  );
}

export async function setResult(
  matchId: number,
  home: number | null,
  away: number | null
): Promise<void> {
  await sbPatch("matches", `id=eq.${matchId}`, {
    home_score: home,
    away_score: away,
  });
}

// Loads the verified teams + group fixtures. Safe to run repeatedly — existing
// rows (and any entered results) are left untouched.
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
