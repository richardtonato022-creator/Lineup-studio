-- Run this in Supabase SQL Editor when you are ready for cloud accounts and saving.
-- This starter schema supports user-owned squads and saved lineups.

create table if not exists public.squads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  players jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.lineups (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  team_name text not null,
  opponent text,
  competition text,
  formation text not null,
  lineup_data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.squads enable row level security;
alter table public.lineups enable row level security;

create policy "Users manage their own squads"
on public.squads for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "Users manage their own lineups"
on public.lineups for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

-- IMPORTANT:
-- Do not expose a Supabase service_role key in frontend code.
-- Admin access should be implemented with server-side checks/custom claims,
-- not by trusting a role value stored in the browser.
