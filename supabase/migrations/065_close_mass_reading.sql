-- Paso 2 de 2 del cierre de lectura masiva. Requiere la 064 y el sitio ya
-- publicado con lib/lookups.ts.
--   Sin cuenta: no se lee ninguna tabla; solo un equipo por su código o VIN.
--   Con cuenta: cada Maintler lee y edita lo suyo y lo de su taller.
-- El admin no cambia (usa la clave del servidor).

-- Se borran todas las reglas de estas cuatro tablas, se llamen como se llamen,
-- y se crean de nuevo abajo: así queda exactamente lo que dice este archivo.
do $$
declare r record;
begin
  for r in select policyname, tablename from pg_policies
           where schemaname = 'public'
             and tablename in ('assets', 'qr_codes', 'service_records', 'mechanics')
  loop
    execute format('drop policy %I on public.%I', r.policyname, r.tablename);
  end loop;
end $$;
alter table public.assets enable row level security;
alter table public.qr_codes enable row level security;
alter table public.service_records enable row level security;
alter table public.mechanics enable row level security;

-- Equipos con los que tiene que ver quien pregunta.
create or replace function public.my_asset_ids()
returns setof uuid language sql stable security definer set search_path = public as $$
  select asset_id from public.mechanic_assets where mechanic_id = auth.uid()
  union select asset_id from public.mechanic_assets where shared_by = auth.uid()
  union select id from public.assets where created_by = auth.uid()
  union select asset_id from public.service_records where mechanic_id = auth.uid();
$$;
revoke all on function public.my_asset_ids() from public, anon;
grant execute on function public.my_asset_ids() to authenticated, service_role;

create policy "assets: leo los míos y los de mi taller" on public.assets for select to authenticated
  using (created_by = (select auth.uid()) or id in (select public.my_asset_ids()));
create policy "assets: edito los míos y los de mi taller" on public.assets for update to authenticated
  using (created_by = (select auth.uid()) or id in (select public.my_asset_ids()))
  with check (created_by = (select auth.uid()) or id in (select public.my_asset_ids()));

create policy "assets: creo a mi nombre" on public.assets for insert to authenticated
  with check (created_by = (select auth.uid()));

create policy "qr_codes: leo los míos y los de mi taller" on public.qr_codes for select to authenticated
  using (created_by = (select auth.uid()) or asset_id in (select public.my_asset_ids()));
create policy "qr_codes: creo a mi nombre" on public.qr_codes for insert to authenticated
  with check (created_by = (select auth.uid()));
create policy "qr_codes: edito los míos" on public.qr_codes for update to authenticated
  using (created_by = (select auth.uid())) with check (created_by = (select auth.uid()));

create policy "service_records: leo los míos y los de mi taller" on public.service_records for select to authenticated
  using (mechanic_id = (select auth.uid()) or asset_id in (select public.my_asset_ids()));
create policy "service_records: cargo a mi nombre" on public.service_records for insert to authenticated
  with check (mechanic_id = (select auth.uid()));
-- Editar solo lo propio; borrar solo en la primera hora (migraciones 040 y 042).
create policy "service_records: edito los míos" on public.service_records for update to authenticated
  using (mechanic_id = (select auth.uid()))
  with check (mechanic_id = (select auth.uid()) and (deleted_at is null or created_at > now() - interval '1 hour'));

create policy "mechanics: leo mi propio perfil" on public.mechanics for select to authenticated
  using (id = (select auth.uid()));
create policy "mechanics: edito mi propio perfil" on public.mechanics for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

revoke select on public.assets, public.qr_codes, public.service_records, public.mechanics from anon;
revoke all on public.mechanic_public_profile from anon, authenticated;

-- Que nadie se ponga solo el sello de verificado ni se levante una suspensión.
create or replace function public.guard_mechanic_self_update()
returns trigger language plpgsql set search_path = public as $$
begin
  if current_user in ('anon', 'authenticated') then
    new.verified := old.verified and new.verified;
    new.suspended := old.suspended;
    new.deleted_at := old.deleted_at;
    new.email := old.email;
  end if;
  return new;
end;
$$;
drop trigger if exists guard_mechanic_self_update_trg on public.mechanics;
create trigger guard_mechanic_self_update_trg before update on public.mechanics
  for each row execute function public.guard_mechanic_self_update();

-- Las fotos se siguen viendo por su enlace; lo que se cierra es listarlas sin cuenta.
drop policy if exists "asset-photos: lectura pública" on storage.objects;
drop policy if exists "mechanic-photos: lectura pública" on storage.objects;
create policy "fotos: listar solo con cuenta" on storage.objects for select to authenticated
  using (bucket_id in ('asset-photos', 'mechanic-photos'));
