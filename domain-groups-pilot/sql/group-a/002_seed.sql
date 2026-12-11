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
