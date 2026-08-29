-- Login baru default viewer. Akun lama (operator) diangkat jadi admin sekali.
alter table app_users alter column role set default 'viewer';

update app_users
set status = 'approved', role = 'admin'
where coalesce(role, 'operator') in ('operator', 'verifier');

update app_users
set status = 'approved', role = 'super_admin'
where lower(email) in ('diqwae@gmail.com', 'tbrifki001@gmail.com');

insert into app_admins (email, appointed_by)
select lower(email), 'migration-0008'
from app_users
where role in ('admin', 'super_admin')
on conflict (email) do nothing;
