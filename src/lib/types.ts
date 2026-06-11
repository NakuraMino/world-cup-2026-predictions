// Database row shapes (mirror supabase/schema.sql).

export type Outcome = "H" | "D" | "A"; // home win, draw, away win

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
  result: Outcome | null; // actual winner; null until played
};

export type DbUser = {
  id: string;
  username: string;
  created_at: string;
};

export type DbPrediction = {
  user_id: string;
  match_id: number;
  pick: Outcome; // who the user thinks wins
};

export type DbChampionPick = {
  user_id: string;
  team_id: string | null;
};
