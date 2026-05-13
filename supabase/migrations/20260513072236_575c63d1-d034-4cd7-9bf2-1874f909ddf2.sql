-- Active emergency green waves (signal preemption corridors)
create table public.active_green_waves (
  id uuid primary key default gen_random_uuid(),
  destination_hospital text not null,
  dest_lat double precision not null,
  dest_lng double precision not null,
  origin_lat double precision not null,
  origin_lng double precision not null,
  path jsonb not null default '[]'::jsonb,
  status text not null default 'active',
  activated_by uuid references auth.users(id) on delete set null,
  activated_at timestamptz not null default now(),
  ended_at timestamptz
);

alter table public.active_green_waves enable row level security;

create policy "Public read green waves"
  on public.active_green_waves for select
  using (true);

create policy "Admins can insert green waves"
  on public.active_green_waves for insert
  to authenticated
  with check (public.has_role(auth.uid(), 'admin'));

create policy "Admins can update green waves"
  on public.active_green_waves for update
  to authenticated
  using (public.has_role(auth.uid(), 'admin'))
  with check (public.has_role(auth.uid(), 'admin'));

create policy "Admins can delete green waves"
  on public.active_green_waves for delete
  to authenticated
  using (public.has_role(auth.uid(), 'admin'));

-- Realtime so all clients see live preemptions
alter publication supabase_realtime add table public.active_green_waves;
alter table public.active_green_waves replica identity full;

create index active_green_waves_status_idx
  on public.active_green_waves (status, activated_at desc);