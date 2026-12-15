create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
declare
  sponsor_company_id uuid;
begin
  if new.raw_user_meta_data->>'signup_type' = 'sponsor' then
    begin
      sponsor_company_id := nullif(new.raw_user_meta_data->>'sponsor_company_id', '')::uuid;
    exception when invalid_text_representation then
      raise exception 'La empresa seleccionada no es válida.';
    end;

    if sponsor_company_id is null or not exists (
      select 1
      from public.sponsor_companies
      where id = sponsor_company_id
        and active = true
    ) then
      raise exception 'La empresa seleccionada no está disponible para el registro.';
    end if;

    insert into public.profiles (id, full_name, role, company_id)
    values (
      new.id,
      coalesce(new.raw_user_meta_data->>'full_name', ''),
      'sponsor',
      sponsor_company_id
    )
    on conflict (id) do update
    set full_name = excluded.full_name,
        role = 'sponsor',
        company_id = excluded.company_id,
        updated_at = now();
  else
    insert into public.profiles (id, full_name)
    values (
      new.id,
      coalesce(new.raw_user_meta_data->>'full_name', '')
    )
    on conflict (id) do update
    set full_name = excluded.full_name,
        updated_at = now();
  end if;

  return new;
end;
$$;
