-- Migration: actual results, for scoring.
-- Run once in the Supabase SQL editor (Dashboard → SQL Editor → New query).

-- The real final standings of each group (entered by the admin).
create table if not exists actual_standings (
  grp     text not null,
  team_id text references teams(id),
  pos     integer not null,            -- 1..4
  primary key (grp, team_id)
);
alter table actual_standings enable row level security;

-- Which teams actually reached each knockout round.
--   round ∈ 'R16','QF','SF','F','CH'  (CH = champion)
create table if not exists actual_results (
  round   text not null,
  team_id text references teams(id),
  primary key (round, team_id)
);
alter table actual_results enable row level security;
