-- Run this entire block in your Supabase SQL Editor

create table if not exists wedding_guests (key text primary key, payload jsonb, updated_at timestamp default now());
create table if not exists wedding_budget (key text primary key, payload jsonb, updated_at timestamp default now());
create table if not exists wedding_vendors (key text primary key, payload jsonb, updated_at timestamp default now());
create table if not exists wedding_outfits (key text primary key, payload jsonb, updated_at timestamp default now());
create table if not exists wedding_timeline (key text primary key, payload jsonb, updated_at timestamp default now());
create table if not exists wedding_todos (key text primary key, payload jsonb, updated_at timestamp default now());
create table if not exists wedding_contacts (key text primary key, payload jsonb, updated_at timestamp default now());
create table if not exists wedding_day_timeline (key text primary key, payload jsonb, updated_at timestamp default now());
create table if not exists wedding_reception_timeline (key text primary key, payload jsonb, updated_at timestamp default now());

alter publication supabase_realtime add table wedding_guests;
alter publication supabase_realtime add table wedding_budget;
alter publication supabase_realtime add table wedding_vendors;
alter publication supabase_realtime add table wedding_outfits;
alter publication supabase_realtime add table wedding_timeline;
alter publication supabase_realtime add table wedding_todos;
alter publication supabase_realtime add table wedding_contacts;
alter publication supabase_realtime add table wedding_day_timeline;
alter publication supabase_realtime add table wedding_reception_timeline;

alter table wedding_guests enable row level security;
alter table wedding_budget enable row level security;
alter table wedding_vendors enable row level security;
alter table wedding_outfits enable row level security;
alter table wedding_timeline enable row level security;
alter table wedding_todos enable row level security;
alter table wedding_contacts enable row level security;
alter table wedding_day_timeline enable row level security;
alter table wedding_reception_timeline enable row level security;

create policy "allow all" on wedding_guests for all using (true) with check (true);
create policy "allow all" on wedding_budget for all using (true) with check (true);
create policy "allow all" on wedding_vendors for all using (true) with check (true);
create policy "allow all" on wedding_outfits for all using (true) with check (true);
create policy "allow all" on wedding_timeline for all using (true) with check (true);
create policy "allow all" on wedding_todos for all using (true) with check (true);
create policy "allow all" on wedding_contacts for all using (true) with check (true);
create policy "allow all" on wedding_day_timeline for all using (true) with check (true);
create policy "allow all" on wedding_reception_timeline for all using (true) with check (true);
