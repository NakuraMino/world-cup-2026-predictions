-- World Cup 2026 Prediction Pool — database schema
-- Run this once in the Supabase SQL editor: Dashboard → SQL Editor → New query → paste → Run.

-- Teams: 48 teams, groups A–L
create table if not exists teams (
  id   text primary key,          -- FIFA 3-letter code, e.g. 'MEX'
  name text not null,
  grp  text not null,             -- 'A'..'L'
  flag text                       -- emoji, optional
);

-- Matches: group stage (72) + knockouts
create table if not exists matches (
  id          integer primary key,   -- official match number
  stage       text not null,         -- 'group','R32','R16','QF','SF','3P','F'
  grp         text,                  -- group letter (group stage only)
  kickoff     timestamptz,
  home_team   text references teams(id),
  away_team   text references teams(id),
  home_label  text,                  -- placeholder for knockouts ('Winner Group A')
  away_label  text,
  result      text                   -- actual winner: 'H' home, 'D' draw, 'A' away; null until played
);

-- Users: username only, no password
create table if not exists users (
  id         uuid primary key default gen_random_uuid(),
  username   text unique not null,
  created_at timestamptz default now()
);

-- Predictions: one winner pick per user per match
create table if not exists predictions (
  user_id    uuid references users(id) on delete cascade,
  match_id   integer references matches(id) on delete cascade,
  pick       text not null,         -- 'H' home win, 'D' draw, 'A' away win
  updated_at timestamptz default now(),
  primary key (user_id, match_id)
);

-- Champion pick (legacy — superseded by the knockout bracket; kept for safety)
create table if not exists champion_picks (
  user_id uuid primary key references users(id) on delete cascade,
  team_id text references teams(id)
);

-- Knockout bracket: the team a user picks to win each knockout match (73..104)
create table if not exists bracket_picks (
  user_id  uuid references users(id) on delete cascade,
  match_id integer not null,
  team_id  text references teams(id),
  primary key (user_id, match_id)
);

-- Actual results (admin-entered), for scoring.
create table if not exists actual_standings (
  grp     text not null,
  team_id text references teams(id),
  pos     integer not null,            -- 1..4
  primary key (grp, team_id)
);
create table if not exists actual_results (
  round   text not null,               -- 'R16','QF','SF','F','CH'
  team_id text references teams(id),
  primary key (round, team_id)
);

-- Lock down direct public access. All reads/writes go through the Next.js
-- server using the service-role key, which bypasses RLS. With RLS enabled and
-- no policies defined, the public anon key can do nothing on its own.
alter table teams          enable row level security;
alter table matches        enable row level security;
alter table users          enable row level security;
alter table predictions      enable row level security;
alter table champion_picks   enable row level security;
alter table bracket_picks    enable row level security;
alter table actual_standings enable row level security;
alter table actual_results   enable row level security;
