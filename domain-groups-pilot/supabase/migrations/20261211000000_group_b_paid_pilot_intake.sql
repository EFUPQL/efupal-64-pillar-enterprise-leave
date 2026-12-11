-- Group B paid-pilot intake: additive migration for already-deployed projects.
-- Apply only to the Group B Supabase project.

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

alter table group_b.paid_pilot_requests enable row level security;

drop policy if exists "group_b_paid_pilot_request_insert" on group_b.paid_pilot_requests;
create policy "group_b_paid_pilot_request_insert"
  on group_b.paid_pilot_requests for insert
  with check (
    privacy_consent = true
    and length(trim(company_name)) between 2 and 160
    and length(trim(contact_email)) between 6 and 254
    and length(trim(job_title)) between 2 and 160
    and length(trim(ai_use_case)) between 10 and 4000
    and length(trim(desired_outcome)) between 10 and 2000
  );

grant usage on schema group_b to anon, authenticated, service_role;
grant insert on group_b.paid_pilot_requests to anon, authenticated, service_role;
