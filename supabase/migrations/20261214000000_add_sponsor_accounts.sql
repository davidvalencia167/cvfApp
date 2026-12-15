create table if not exists public.sponsor_companies (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.sponsor_companies enable row level security;
revoke all on public.sponsor_companies from anon, authenticated;
grant all on public.sponsor_companies to service_role;

alter table public.profiles
  add column if not exists company_id uuid references public.sponsor_companies(id) on delete set null;

drop policy if exists "Sponsors can view their company" on public.sponsor_companies;
create policy "Sponsors can view their company"
on public.sponsor_companies for select
to authenticated
using (
  exists (
    select 1
    from public.profiles
    where profiles.id = (select auth.uid())
      and profiles.company_id = sponsor_companies.id
  )
);

alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles
  add constraint profiles_role_check
  check (role in ('attendee', 'staff', 'admin', 'sponsor'));

alter table public.company_leads
  add column if not exists company_id uuid references public.sponsor_companies(id) on delete set null,
  add column if not exists scanned_by uuid references auth.users(id) on delete set null;

insert into public.sponsor_companies (name)
select distinct company_name
from public.company_leads
where nullif(btrim(company_name), '') is not null
on conflict (name) do nothing;

update public.company_leads as lead
set company_id = company.id
from public.sponsor_companies as company
where lead.company_name = company.name
  and lead.company_id is null;
