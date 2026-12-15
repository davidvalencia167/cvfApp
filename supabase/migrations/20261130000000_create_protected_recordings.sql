create table if not exists public.recordings (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  speaker text,
  recorded_at date,
  duration_seconds integer check (duration_seconds is null or duration_seconds > 0),
  storage_path text not null unique,
  published boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.recordings enable row level security;
revoke all on public.recordings from anon, authenticated;
grant select, insert, update, delete on public.recordings to service_role;

insert into storage.buckets (id, name, public, allowed_mime_types)
values ('recordings', 'recordings', false, array['video/mp4', 'video/quicktime', 'video/webm'])
on conflict (id) do update
set public = false,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Users can update own profile" on public.profiles;
