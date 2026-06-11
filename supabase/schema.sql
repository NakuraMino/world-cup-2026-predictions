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
  home_score  integer,               -- actual result; null until played
  away_score  integer
);

-- Users: username only, no password
create table if not exists users (
  id         uuid primary key default gen_random_uuid(),
  username   text unique not null,
  created_at timestamptz default now()
);

-- Predictions: one scoreline per user per match
create table if not exists predictions (
  user_id    uuid references users(id) on delete cascade,
  match_id   integer references matches(id) on delete cascade,
  home_score integer not null,
  away_score integer not null,
  updated_at timestamptz default now(),
  primary key (user_id, match_id)
);

-- Champion pick (bonus points)
create table if not exists champion_picks (
  user_id uuid primary key references users(id) on delete cascade,
  team_id text references teams(id)
);

-- Lock down direct public access. All reads/writes go through the Next.js
-- server using the service-role key, which bypasses RLS. With RLS enabled and
-- no policies defined, the public anon key can do nothing on its own.
alter table teams          enable row level security;
alter table matches        enable row level security;
alter table users          enable row level security;
alter table predictions    enable row level security;
alter table champion_picks enable row level security;
