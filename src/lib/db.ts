// Server-only data access. Everything here uses the Supabase service-role
// client, so never import this file from a client component.
import { getSupabaseAdmin } from "./supabase";
import { TEAMS, GROUP_FIXTURES } from "@/data/fixtures";
import type {
  DbTeam,
  DbMatch,
  DbUser,
  DbPrediction,
  DbChampionPick,
} from "./types";

export async function getTeams(): Promise<DbTeam[]> {
  const sb = getSupabaseAdmin();
  const { data, error } = await sb
    .from("teams")
    .select("*")
    .order("grp")
    .order("name");
  if (error) throw error;
  return (data ?? []) as DbTeam[];
}

export async function getMatches(): Promise<DbMatch[]> {
  const sb = getSupabaseAdmin();
  const { data, error } = await sb.from("matches").select("*").order("id");
  if (error) throw error;
  return (data ?? []) as DbMatch[];
}

export async function getOrCreateUser(username: string): Promise<DbUser> {
  const sb = getSupabaseAdmin();
  const clean = username.trim();
  const { data: existing } = await sb
    .from("users")
    .select("*")
    .ilike("username", clean)
    .maybeSingle();
  if (existing) return existing as DbUser;

  const { data, error } = await sb
    .from("users")
    .insert({ username: clean })
    .select()
    .single();
  if (error) throw error;
  return data as DbUser;
}

export async function getUserById(id: string): Promise<DbUser | null> {
  const sb = getSupabaseAdmin();
  const { data } = await sb.from("users").select("*").eq("id", id).maybeSingle();
  return (data as DbUser) ?? null;
}

export async function getAllUsers(): Promise<DbUser[]> {
  const sb = getSupabaseAdmin();
  const { data } = await sb.from("users").select("*").order("username");
  return (data ?? []) as DbUser[];
}

export async function getPredictionsForUser(
  userId: string
): Promise<DbPrediction[]> {
  const sb = getSupabaseAdmin();
  const { data } = await sb
    .from("predictions")
    .select("*")
    .eq("user_id", userId);
  return (data ?? []) as DbPrediction[];
}

export async function getAllPredictions(): Promise<DbPrediction[]> {
  const sb = getSupabaseAdmin();
  const { data } = await sb.from("predictions").select("*");
  return (data ?? []) as DbPrediction[];
}

export async function savePredictions(
  userId: string,
  entries: { matchId: number; home: number; away: number }[]
): Promise<void> {
  if (entries.length === 0) return;
  const sb = getSupabaseAdmin();
  const now = new Date().toISOString();
  const rows = entries.map((e) => ({
    user_id: userId,
    match_id: e.matchId,
    home_score: e.home,
    away_score: e.away,
    updated_at: now,
  }));
  const { error } = await sb
    .from("predictions")
    .upsert(rows, { onConflict: "user_id,match_id" });
  if (error) throw error;
}

export async function getChampionPicks(): Promise<DbChampionPick[]> {
  const sb = getSupabaseAdmin();
  const { data } = await sb.from("champion_picks").select("*");
  return (data ?? []) as DbChampionPick[];
}

export async function setChampionPick(
  userId: string,
  teamId: string | null
): Promise<void> {
  const sb = getSupabaseAdmin();
  const { error } = await sb
    .from("champion_picks")
    .upsert({ user_id: userId, team_id: teamId }, { onConflict: "user_id" });
  if (error) throw error;
}

export async function setResult(
  matchId: number,
  home: number | null,
  away: number | null
): Promise<void> {
  const sb = getSupabaseAdmin();
  const { error } = await sb
    .from("matches")
    .update({ home_score: home, away_score: away })
    .eq("id", matchId);
  if (error) throw error;
}

// Loads the verified teams + group fixtures into the database. Safe to run
// more than once — existing rows (and any results already entered) are left
// untouched.
export async function seedTeamsAndFixtures(): Promise<{
  teams: number;
  matches: number;
}> {
  const sb = getSupabaseAdmin();

  const teamRows = TEAMS.map((t) => ({
    id: t.id,
    name: t.name,
    grp: t.group,
    flag: t.flag,
  }));
  const { error: teamErr } = await sb
    .from("teams")
    .upsert(teamRows, { onConflict: "id", ignoreDuplicates: true });
  if (teamErr) throw teamErr;

  const matchRows = GROUP_FIXTURES.map((f) => ({
    id: f.id,
    stage: "group",
    grp: f.group,
    kickoff: `${f.date}T00:00:00Z`,
    home_team: f.home,
    away_team: f.away,
  }));
  const { error: matchErr } = await sb
    .from("matches")
    .upsert(matchRows, { onConflict: "id", ignoreDuplicates: true });
  if (matchErr) throw matchErr;

  return { teams: teamRows.length, matches: matchRows.length };
}
