-- Paso 1 de 2 del cierre de lectura masiva (Facu, 30/12/2026: "hay que
-- mantener nuestra información a salvo de ladrones y de robots").
-- Agrega formas de pedir UNA cosa puntual (un equipo por su código o VIN, un
-- perfil por su enlace). No cierra nada: eso lo hace el paso siguiente, cuando
-- el sitio ya use estas funciones.

create index if not exists qr_codes_code_lower_idx on public.qr_codes (lower(code));

-- Un equipo por el código de su QR, con su historial. null = el código no existe.
-- asset = null: QR sin asignar (asset_id null) o equipo borrado (asset_id con valor).
create or replace function public.asset_by_code(p_code text)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'code', q.code,
    'asset_id', q.asset_id,
    'asset', (
      select jsonb_build_object(
        'id', a.id, 'asset_type', a.asset_type, 'brand', a.brand, 'model', a.model,
        'nickname', a.nickname, 'vin_serial', a.vin_serial, 'year', a.year, 'plate', a.plate,
        'fuel_type', a.fuel_type, 'location', a.location, 'photo_url', a.photo_url, 'created_by', a.created_by)
      from public.assets a where a.id = q.asset_id and a.deleted_at is null),
    'services', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', s.id, 'service_date', s.service_date, 'service_type', s.service_type,
        'km_hours', s.km_hours, 'notes', s.notes, 'created_at', s.created_at,
        'mechanics', case when m.id is null then null else
          jsonb_build_object('name', m.name, 'verified', m.verified, 'profession', m.profession) end
        ) order by s.service_date desc, s.created_at desc)
      from public.service_records s
      join public.assets a on a.id = s.asset_id and a.deleted_at is null
      left join public.mechanics m on m.id = s.mechanic_id
      where s.asset_id = q.asset_id and s.deleted_at is null), '[]'::jsonb))
  from public.qr_codes q
  where lower(q.code) = lower(trim(p_code))
  order by (q.code = trim(p_code)) desc
  limit 1;
$$;

-- Un equipo por su VIN o número de serie exacto.
create or replace function public.asset_by_vin(p_vin text)
returns table (id uuid, asset_type text, brand text, model text, nickname text, code text)
language sql stable security definer set search_path = public as $$
  select a.id, a.asset_type, a.brand, a.model, a.nickname,
         (select q.code from public.qr_codes q where q.asset_id = a.id order by q.created_at limit 1)
  from public.assets a
  where trim(p_vin) <> '' and lower(a.vin_serial) = lower(trim(p_vin)) and a.deleted_at is null
  order by a.created_at
  limit 1;
$$;

-- Resumen de equipos puntuales por id (vincular uno existente, fusionar duplicados).
create or replace function public.assets_brief(p_ids uuid[])
returns table (id uuid, asset_type text, brand text, model text, nickname text, year int,
               vin_serial text, created_at timestamptz, services bigint, qr_codes bigint)
language sql stable security definer set search_path = public as $$
  select a.id, a.asset_type, a.brand, a.model, a.nickname, a.year, a.vin_serial, a.created_at,
         (select count(*) from public.service_records s where s.asset_id = a.id and s.deleted_at is null),
         (select count(*) from public.qr_codes q where q.asset_id = a.id)
  from public.assets a
  where a.id = any (p_ids[1:10]) and a.deleted_at is null;
$$;

-- Perfil público de un Maintler por el código de su tarjeta.
create or replace function public.maintler_by_code(p_code text)
returns table (id uuid, name text, verified boolean, profession text, workshop_name text, photo_url text,
               created_at timestamptz, maintler_code text, phone text, contact_email text,
               instagram_url text, facebook_url text, website_url text, location text)
language sql stable security definer set search_path = public as $$
  select m.id, m.name, m.verified, m.profession, m.workshop_name, m.photo_url, m.created_at, m.maintler_code,
         m.phone, m.contact_email, m.instagram_url, m.facebook_url, m.website_url, m.location
  from public.mechanics m where m.maintler_code = p_code limit 1;
$$;

-- Datos visibles (sin mail ni teléfono) de Maintlers puntuales, por id.
create or replace function public.maintler_cards(p_ids uuid[])
returns table (id uuid, name text, workshop_name text, photo_url text, profession text, verified boolean, active boolean)
language sql stable security definer set search_path = public as $$
  select m.id, m.name, m.workshop_name, m.photo_url, m.profession, m.verified, m.deleted_at is null
  from public.mechanics m where m.id = any (p_ids[1:500]);
$$;

-- Buscar un Maintler en el chat: por nombre o taller, o por su mail completo.
create or replace function public.search_maintlers(p_term text)
returns table (id uuid, name text, workshop_name text, photo_url text)
language sql stable security definer set search_path = public as $$
  select m.id, m.name, m.workshop_name, m.photo_url
  from public.mechanics m
  where auth.uid() is not null and m.id <> auth.uid() and m.deleted_at is null
    and length(trim(p_term)) >= 2
    and (strpos(lower(m.name), lower(trim(p_term))) > 0
      or strpos(lower(coalesce(m.workshop_name, '')), lower(trim(p_term))) > 0
      or lower(m.email) = lower(trim(p_term)))
  order by m.name limit 8;
$$;

revoke all on function public.asset_by_code(text), public.asset_by_vin(text), public.assets_brief(uuid[]),
  public.maintler_by_code(text), public.maintler_cards(uuid[]), public.search_maintlers(text) from public, anon, authenticated;
grant execute on function public.asset_by_code(text), public.asset_by_vin(text), public.maintler_by_code(text)
  to anon, authenticated, service_role;
grant execute on function public.assets_brief(uuid[]), public.maintler_cards(uuid[]), public.search_maintlers(text)
  to authenticated, service_role;
