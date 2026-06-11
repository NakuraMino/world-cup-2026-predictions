-- One-time migration: switch from score predictions to winner-only.
-- Run this once in the Supabase SQL editor (Dashboard → SQL Editor → New query).
-- Safe: predictions had no real data yet, so we recreate that table cleanly.

-- Predictions now store a single winner pick instead of a scoreline.
drop table if exists predictions;
create table predictions (
  user_id    uuid references users(id) on delete cascade,
  match_id   integer references matches(id) on delete cascade,
  pick       text not null,         -- 'H' home win, 'D' draw, 'A' away win
  updated_at timestamptz default now(),
  primary key (user_id, match_id)
);
alter table predictions enable row level security;

-- Matches now store the actual winner instead of a scoreline.
alter table matches drop column if exists home_score;
alter table matches drop column if exists away_score;
alter table matches add column if not exists result text;  -- 'H','D','A'
