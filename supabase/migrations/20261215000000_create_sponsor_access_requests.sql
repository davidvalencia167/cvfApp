create table if not exists public.sponsor_access_requests (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null,
  company_name text not null,
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected', 'completed')),
  company_id uuid references public.sponsor_companies(id) on delete set null,
  sponsor_user_id uuid references auth.users(id) on delete set null,
  reviewed_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);

create unique index if not exists sponsor_access_requests_one_pending_per_email
  on public.sponsor_access_requests (email)
  where status = 'pending';

alter table public.sponsor_access_requests enable row level security;
revoke all on public.sponsor_access_requests from anon, authenticated;
grant all on public.sponsor_access_requests to service_role;
