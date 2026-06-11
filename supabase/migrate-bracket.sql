-- Migration: add knockout bracket predictions.
-- Run once in the Supabase SQL editor (Dashboard → SQL Editor → New query).

create table if not exists bracket_picks (
  user_id  uuid references users(id) on delete cascade,
  match_id integer not null,            -- knockout match number (73..104)
  team_id  text references teams(id),   -- team the user picks to win that match
  primary key (user_id, match_id)
);
alter table bracket_picks enable row level security;
