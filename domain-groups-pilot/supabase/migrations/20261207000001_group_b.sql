-- EFUPAL SQL Group B
-- Domains: efupal.com (PILOT) | efupal.net | efupal.io
-- Target: Supabase only (shared project via SUPABASE_PROJECT_REF_GROUP_B)

create schema if not exists group_b;

create extension if not exists "pgcrypto";

create table if not exists group_b.domains (
  id uuid primary key default gen_random_uuid(),
  domain text not null unique check (domain in ('efupal.com', 'efupal.net', 'efupal.io')),
  role text not null,
  is_pilot boolean not null default false,
  origin text not null,
  created_at timestamptz not null default now()
);

create table if not exists group_b.members (
  id uuid primary key default gen_random_uuid(),
  domain text not null references group_b.domains (domain) on update cascade,
  email text not null,
  seat text not null check (seat in ('human', 'agent')),
  charter_accepted boolean not null default false,
  source text not null default 'enterprise',
  meta jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  unique (domain, email)
);

create table if not exists group_b.waitlist_efupal_com (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  seat text not null check (seat in ('human', 'agent')),
  charter_accepted boolean not null default false,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists group_b.waitlist_efupal_net (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  seat text not null check (seat in ('human', 'agent')),
  charter_accepted boolean not null default false,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists group_b.waitlist_efupal_io (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  seat text not null check (seat in ('human', 'agent')),
  charter_accepted boolean not null default false,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists group_b.api_events (
  id uuid primary key default gen_random_uuid(),
  domain text not null default 'efupal.io',
  event_type text not null,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists group_b.paid_pilot_requests (
  id uuid primary key default gen_random_uuid(),
  contact_email text not null,
  company_name text not null,
  job_title text not null,
  ai_use_case text not null,
  desired_outcome text not null,
  privacy_consent boolean not null check (privacy_consent = true),
  status text not null default 'new' check (status in ('new', 'reviewing', 'qualified', 'declined', 'converted')),
  created_at timestamptz not null default now()
);

create index if not exists idx_group_b_members_domain on group_b.members (domain);
create index if not exists idx_group_b_members_created on group_b.members (created_at desc);
create index if not exists idx_group_b_api_events_created on group_b.api_events (created_at desc);

alter table group_b.domains enable row level security;
alter table group_b.members enable row level security;
alter table group_b.waitlist_efupal_com enable row level security;
alter table group_b.waitlist_efupal_net enable row level security;
alter table group_b.waitlist_efupal_io enable row level security;
alter table group_b.api_events enable row level security;
alter table group_b.paid_pilot_requests enable row level security;

drop policy if exists "group_b_domains_public_read" on group_b.domains;
drop policy if exists "group_b_waitlist_com_insert" on group_b.waitlist_efupal_com;
drop policy if exists "group_b_waitlist_net_insert" on group_b.waitlist_efupal_net;
drop policy if exists "group_b_waitlist_io_insert" on group_b.waitlist_efupal_io;
drop policy if exists "group_b_api_events_insert" on group_b.api_events;
drop policy if exists "group_b_paid_pilot_request_insert" on group_b.paid_pilot_requests;

create policy "group_b_domains_public_read"
  on group_b.domains for select
  using (true);

create policy "group_b_waitlist_com_insert"
  on group_b.waitlist_efupal_com for insert
  with check (charter_accepted = true);

create policy "group_b_waitlist_net_insert"
  on group_b.waitlist_efupal_net for insert
  with check (charter_accepted = true);

create policy "group_b_waitlist_io_insert"
  on group_b.waitlist_efupal_io for insert
  with check (charter_accepted = true);

create policy "group_b_api_events_insert"
  on group_b.api_events for insert
  with check (domain = 'efupal.io' and event_type = 'join');

create policy "group_b_paid_pilot_request_insert"
  on group_b.paid_pilot_requests for insert
  with check (
    privacy_consent = true
    and length(trim(company_name)) between 2 and 160
    and length(trim(contact_email)) between 6 and 254
    and length(trim(ai_use_case)) between 10 and 4000
  );

grant usage on schema group_b to anon, authenticated, service_role;
grant select on group_b.domains to anon, authenticated, service_role;
grant insert on group_b.waitlist_efupal_com, group_b.waitlist_efupal_net, group_b.waitlist_efupal_io, group_b.api_events, group_b.paid_pilot_requests to anon, authenticated, service_role;

insert into group_b.domains (domain, role, is_pilot, origin)
values
  ('efupal.com', 'pilot', true, 'https://efupal.com'),
  ('efupal.net', 'defensive', false, 'https://efupal.net'),
  ('efupal.io', 'devtools', false, 'https://efupal.io')
on conflict (domain) do update
set role = excluded.role, is_pilot = excluded.is_pilot, origin = excluded.origin;
-- Seed Group B domains (idempotent) — efupal.com is PILOT
insert into group_b.domains (domain, role, is_pilot, origin)
values
  ('efupal.com', 'pilot', true, 'https://efupal.com'),
  ('efupal.net', 'defensive', false, 'https://efupal.net'),
  ('efupal.io', 'devtools', false, 'https://efupal.io')
on conflict (domain) do update
set
  role = excluded.role,
  is_pilot = excluded.is_pilot,
  origin = excluded.origin;
