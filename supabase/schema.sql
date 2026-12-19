-- Run this once in the Supabase SQL Editor.
-- Row level security is on and there are no policies, so only the server (secret key) can read or write.

create table if not exists reports (
  id text primary key,
  lines jsonb not null,
  current_monthly numeric not null,
  optimised_monthly numeric not null,
  created_at timestamptz not null default now()
);

create table if not exists leads (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  company text,
  role text,
  spend_band text,
  kind text not null check (kind in ('report', 'price_alert')),
  wants_call boolean not null default false,
  report_id text not null references reports(id),
  created_at timestamptz not null default now()
);

alter table reports enable row level security;
alter table leads enable row level security;

-- Newer Supabase projects do not give the server key access to new tables by default
grant usage on schema public to service_role;
grant all on table public.reports to service_role;
grant all on table public.leads to service_role;
