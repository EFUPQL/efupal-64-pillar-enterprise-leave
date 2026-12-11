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
