-- Snapshot armada bersama (satu dinas) — sumber data terbaru antar perangkat
create table if not exists fleet_cloud (
  id text primary key,
  payload text not null,
  exported_at text not null,
  updated_by text,
  updated_at timestamptz not null default now()
);
