
create table public.traffic_incidents (
  id uuid primary key default gen_random_uuid(),
  location text not null,
  lat double precision not null,
  lng double precision not null,
  type text not null,
  severity text not null default 'low',
  timestamp timestamptz not null default now()
);
alter table public.traffic_incidents enable row level security;
create policy "Public read incidents" on public.traffic_incidents for select using (true);
create policy "Public insert incidents" on public.traffic_incidents for insert with check (true);

create table public.congestion_predictions (
  id uuid primary key default gen_random_uuid(),
  road_segment text not null,
  lat double precision not null,
  lng double precision not null,
  probability double precision not null,
  timeframe text not null,
  created_at timestamptz not null default now()
);
alter table public.congestion_predictions enable row level security;
create policy "Public read predictions" on public.congestion_predictions for select using (true);

create table public.environmental_metrics (
  id uuid primary key default gen_random_uuid(),
  co2_reduction double precision not null,
  fuel_saved double precision not null,
  date date not null default current_date
);
alter table public.environmental_metrics enable row level security;
create policy "Public read env metrics" on public.environmental_metrics for select using (true);
