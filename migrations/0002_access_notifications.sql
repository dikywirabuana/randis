-- User access control + in-app notifications
create table if not exists app_users (
  user_id     text primary key,
  email       text not null,
  name        text,
  image       text,
  status      text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected')),
  created_at  timestamptz not null default now(),
  decided_at  timestamptz,
  decided_by  text
);

create index if not exists app_users_status_idx on app_users (status);
create index if not exists app_users_email_idx on app_users (email);

create table if not exists notifications (
  id          text primary key,
  user_id     text not null,
  type        text not null,
  title       text not null,
  body        text not null default '',
  meta        text not null default '{}',
  is_read     boolean not null default false,
  created_at  timestamptz not null default now()
);

create index if not exists notifications_user_id_idx on notifications (user_id);
create index if not exists notifications_user_unread_idx on notifications (user_id, is_read);
