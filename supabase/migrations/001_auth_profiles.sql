-- 001 · Cuenta de cliente (HU-01, HU-02, HU-03, HU-15 parcial)
-- Ejecutar en Supabase > SQL Editor. Es seguro ejecutarlo una sola vez.

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null check (char_length(btrim(full_name)) between 1 and 80),
  email text not null,
  created_at timestamptz not null default now()
);

create table public.legal_acceptances (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  document text not null check (document in ('terms', 'privacy')),
  version text not null,
  accepted_at timestamptz not null default now()
);
create index legal_acceptances_user_idx on public.legal_acceptances(user_id);

alter table public.profiles enable row level security;
alter table public.legal_acceptances enable row level security;

-- Cada cliente solo ve su fila; solo puede cambiar su nombre.
create policy profiles_select_own on public.profiles
  for select to authenticated using (id = auth.uid());
create policy profiles_update_own on public.profiles
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
create policy legal_select_own on public.legal_acceptances
  for select to authenticated using (user_id = auth.uid());

revoke all on public.profiles from anon, authenticated;
revoke all on public.legal_acceptances from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (full_name) on public.profiles to authenticated;
grant select on public.legal_acceptances to authenticated;

-- Al crear un usuario: crea su perfil y registra la aceptación de los términos (RN-26).
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_name text := btrim(coalesce(new.raw_user_meta_data ->> 'full_name', ''));
  v_version text := new.raw_user_meta_data ->> 'accepted_legal_version';
begin
  if v_version is null or v_version = '' then
    raise exception 'Debes aceptar los términos y la política de privacidad';
  end if;
  if v_name = '' then
    raise exception 'El nombre es obligatorio';
  end if;
  insert into public.profiles (id, full_name, email) values (new.id, v_name, new.email);
  insert into public.legal_acceptances (user_id, document, version)
    values (new.id, 'terms', v_version), (new.id, 'privacy', v_version);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
