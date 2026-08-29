alter table app_users add column if not exists role text not null default 'operator';

create table if not exists vehicle_usages (
  id            text primary key,
  vehicle_id    text not null,
  payload       text not null,
  workflow      text not null default 'posted',
  created_by    text,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create index if not exists vehicle_usages_vehicle_idx on vehicle_usages (vehicle_id);
create index if not exists vehicle_usages_workflow_idx on vehicle_usages (workflow);
