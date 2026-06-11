// Database row shapes (mirror supabase/schema.sql).

export type DbTeam = {
  id: string;
  name: string;
  grp: string;
  flag: string | null;
};

export type DbMatch = {
  id: number;
  stage: string;
  grp: string | null;
  kickoff: string | null;
  home_team: string | null;
  away_team: string | null;
  home_label: string | null;
  away_label: string | null;
  home_score: number | null;
  away_score: number | null;
};

export type DbUser = {
  id: string;
  username: string;
  created_at: string;
};

export type DbPrediction = {
  user_id: string;
  match_id: number;
  home_score: number;
  away_score: number;
};

export type DbChampionPick = {
  user_id: string;
  team_id: string | null;
};
