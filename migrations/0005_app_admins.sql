create table if not exists app_admins (
  email        text primary key,
  appointed_by text,
  created_at   timestamptz not null default now()
);
