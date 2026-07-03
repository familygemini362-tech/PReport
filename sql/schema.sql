-- ============================================================
-- Classroom Issue Reports — Supabase schema
-- Run this once in: Supabase Dashboard → SQL Editor → New query
-- ============================================================

create extension if not exists "pgcrypto";

-- ---------- Table ----------
create table if not exists public.reports (
  id             uuid primary key default gen_random_uuid(),
  created_at     timestamptz not null default now(),
  location       text not null,
  category       text not null,
  description    text not null,
  reporter_name    text,
  reporter_contact text,
  image_url      text,
  status         text not null default 'pending'
                   check (status in ('pending', 'acknowledged', 'fixed', 'rejected')),
  admin_note     text,
  acknowledged_at timestamptz,
  resolved_at     timestamptz
);

create index if not exists reports_status_idx on public.reports (status);
create index if not exists reports_created_at_idx on public.reports (created_at desc);
create index if not exists reports_category_idx on public.reports (category);

alter table public.reports enable row level security;

-- Anyone (including anonymous visitors) can submit a report.
drop policy if exists "public can insert reports" on public.reports;
create policy "public can insert reports"
  on public.reports for insert
  to anon, authenticated
  with check (true);

-- Only logged-in admins can read the raw table (includes reporter contact info).
drop policy if exists "admin can select reports" on public.reports;
create policy "admin can select reports"
  on public.reports for select
  to authenticated
  using (true);

-- Only logged-in admins can update status / notes.
drop policy if exists "admin can update reports" on public.reports;
create policy "admin can update reports"
  on public.reports for update
  to authenticated
  using (true)
  with check (true);

-- Only logged-in admins can delete reports (single or bulk by age).
drop policy if exists "admin can delete reports" on public.reports;
create policy "admin can delete reports"
  on public.reports for delete
  to authenticated
  using (true);

-- ---------- Public view (no personal contact info) ----------
-- Used by the public stats/dashboard page — safe to expose to anon.
-- NOTE: intentionally created WITHOUT security_invoker, so it runs with the
-- view owner's privileges (postgres) and bypasses RLS on the base table —
-- this is what lets anon read a filtered set of columns without ever being
-- granted direct SELECT on public.reports (which holds reporter contact info).
create or replace view public.public_reports as
  select
    id,
    created_at,
    location,
    category,
    description,
    image_url,
    status,
    admin_note,
    acknowledged_at,
    resolved_at
  from public.reports;

grant select on public.public_reports to anon, authenticated;

-- Deliberately no anon SELECT policy on public.reports itself — anon only
-- ever reads through the view above, so reporter_name/reporter_contact
-- never leave the database for public requests.

-- ---------- Storage bucket for report photos ----------
insert into storage.buckets (id, name, public)
values ('report-images', 'report-images', true)
on conflict (id) do nothing;

drop policy if exists "public can upload report images" on storage.objects;
create policy "public can upload report images"
  on storage.objects for insert
  to anon, authenticated
  with check (bucket_id = 'report-images');

drop policy if exists "public can view report images" on storage.objects;
create policy "public can view report images"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'report-images');

-- ============================================================
-- After running this file:
-- 1. Go to Authentication → Users → Add user, create your admin
--    login (email + password). That's the only account that can
--    sign in to /admin.
-- 2. Copy Project URL and the "anon public" API key from
--    Settings → API into the web app's .env file.
-- ============================================================
