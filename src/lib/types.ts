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
  result: string | null;
};

export type DbUser = {
  id: string;
  username: string;
  created_at: string;
};

// Predicted ordering. scope is a group letter 'A'..'L' (pos 1..4 = finishing
// order) or 'THIRDS' (pos 1..12 = best→worst of the 3rd-place teams).
export type DbRanking = {
  user_id: string;
  scope: string;
  team_id: string;
  pos: number;
};

// A team the user picks to win a knockout match (match_id 73..104).
export type DbBracketPick = {
  user_id: string;
  match_id: number;
  team_id: string;
};

// Actual results (admin-entered).
export type DbActualStanding = {
  grp: string;
  team_id: string;
  pos: number;
};

export type DbActualResult = {
  round: string; // 'R16' | 'QF' | 'SF' | 'F' | 'CH'
  team_id: string;
};
