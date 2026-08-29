alter table fleet_cloud add column if not exists revision integer not null default 1;
alter table fleet_cloud add column if not exists updated_by_email text;

create table if not exists audit_logs (
  id           text primary key,
  user_id      text,
  user_email   text,
  action       text not null,
  entity_type  text not null default '',
  entity_id    text not null default '',
  before_json  text not null default '',
  after_json   text not null default '',
  created_at   timestamptz not null default now()
);

create index if not exists audit_logs_created_idx on audit_logs (created_at desc);
