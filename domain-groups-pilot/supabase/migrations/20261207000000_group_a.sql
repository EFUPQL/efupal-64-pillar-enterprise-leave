-- EFUPAL SQL Group A
-- Domains: efupal.ai | efupal.org | efupal.co
-- Target: Supabase only (shared project via SUPABASE_PROJECT_REF_GROUP_A)

create schema if not exists group_a;

create extension if not exists "pgcrypto";

create table if not exists group_a.domains (
  id uuid primary key default gen_random_uuid(),
  domain text not null unique check (domain in ('efupal.ai', 'efupal.org', 'efupal.co')),
  role text not null,
  is_primary boolean not null default false,
  origin text not null,
  created_at timestamptz not null default now()
);

create table if not exists group_a.members (
  id uuid primary key default gen_random_uuid(),
  domain text not null references group_a.domains (domain) on update cascade,
  email text not null,
  seat text not null check (seat in ('human', 'agent')),
  charter_accepted boolean not null default false,
  source text not null default 'assembly',
  meta jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  unique (domain, email)
);

create table if not exists group_a.waitlist_efupal_ai (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  seat text not null check (seat in ('human', 'agent')),
  charter_accepted boolean not null default false,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists group_a.waitlist_efupal_org (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  seat text not null check (seat in ('human', 'agent')),
  charter_accepted boolean not null default false,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists group_a.waitlist_efupal_co (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  seat text not null check (seat in ('human', 'agent')),
  charter_accepted boolean not null default false,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_group_a_members_domain on group_a.members (domain);
create index if not exists idx_group_a_members_created on group_a.members (created_at desc);

alter table group_a.domains enable row level security;
alter table group_a.members enable row level security;
alter table group_a.waitlist_efupal_ai enable row level security;
alter table group_a.waitlist_efupal_org enable row level security;
alter table group_a.waitlist_efupal_co enable row level security;

drop policy if exists "group_a_domains_public_read" on group_a.domains;
drop policy if exists "group_a_waitlist_ai_insert" on group_a.waitlist_efupal_ai;
drop policy if exists "group_a_waitlist_org_insert" on group_a.waitlist_efupal_org;
drop policy if exists "group_a_waitlist_co_insert" on group_a.waitlist_efupal_co;

create policy "group_a_domains_public_read"
  on group_a.domains for select
  using (true);

create policy "group_a_waitlist_ai_insert"
  on group_a.waitlist_efupal_ai for insert
  with check (charter_accepted = true);

create policy "group_a_waitlist_org_insert"
  on group_a.waitlist_efupal_org for insert
  with check (charter_accepted = true);

create policy "group_a_waitlist_co_insert"
  on group_a.waitlist_efupal_co for insert
  with check (charter_accepted = true);

grant usage on schema group_a to anon, authenticated, service_role;
grant select on group_a.domains to anon, authenticated, service_role;
grant insert on group_a.waitlist_efupal_ai, group_a.waitlist_efupal_org, group_a.waitlist_efupal_co to anon, authenticated, service_role;

insert into group_a.domains (domain, role, is_primary, origin)
values
  ('efupal.ai', 'primary', true, 'https://efupal.ai'),
  ('efupal.org', 'foundation', false, 'https://efupal.org'),
  ('efupal.co', 'commercial', false, 'https://efupal.co')
on conflict (domain) do update
set role = excluded.role, is_primary = excluded.is_primary, origin = excluded.origin;
-- Seed Group A domains (idempotent)
insert into group_a.domains (domain, role, is_primary, origin)
values
  ('efupal.ai', 'primary', true, 'https://efupal.ai'),
  ('efupal.org', 'foundation', false, 'https://efupal.org'),
  ('efupal.co', 'commercial', false, 'https://efupal.co')
on conflict (domain) do update
set
  role = excluded.role,
  is_primary = excluded.is_primary,
  origin = excluded.origin;
