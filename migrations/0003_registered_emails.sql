-- Email yang didaftarkan admin untuk login email + password global
create table if not exists registered_emails (
  email text primary key,
  name text,
  note text,
  created_by text,
  created_at timestamptz not null default now()
);

create index if not exists registered_emails_created_at_idx
  on registered_emails (created_at desc);
