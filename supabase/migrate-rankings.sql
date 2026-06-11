-- Migration: switch the group stage from match picks to rankings.
-- Run once in the Supabase SQL editor (Dashboard → SQL Editor → New query).

-- Old match-based predictions are no longer used.
drop table if exists predictions;

-- Predicted orderings:
--   scope 'A'..'L'  → pos 1..4 = that group's finishing order
--   scope 'THIRDS'  → pos 1..12 = best→worst of the 3rd-place teams
create table if not exists rankings (
  user_id  uuid references users(id) on delete cascade,
  scope    text not null,
  team_id  text references teams(id),
  pos      integer not null,
  primary key (user_id, scope, team_id)
);
alter table rankings enable row level security;

-- Knockout bracket picks (the team you pick to win each knockout match).
create table if not exists bracket_picks (
  user_id  uuid references users(id) on delete cascade,
  match_id integer not null,
  team_id  text references teams(id),
  primary key (user_id, match_id)
);
alter table bracket_picks enable row level security;
