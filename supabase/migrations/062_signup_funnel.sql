-- Recorrido demo → registro → cuenta (Facu, 30/12/2026: "se escanea el demo
-- pero nadie se registra"). Contadores por día, sin datos de personas: ni id
-- de visitante, ni IP, ni email. Solo escribe y lee el servidor.
create table if not exists public.funnel_daily (
  day date not null default ((now() at time zone 'utc')::date),
  event text not null check (event in ('demo_view','demo_try','demo_cta','feedback_sent','home_cta','register_view','register_submit','code_shown','account_ready')),
  source text not null default 'other' check (source in ('demo','home','sticker','other')),
  country text not null default '' check (length(country) <= 2),
  count integer not null default 0,
  primary key (day, event, source, country)
);

alter table public.funnel_daily enable row level security;
revoke all on public.funnel_daily from anon, authenticated;
grant select, insert, update on public.funnel_daily to service_role;

create or replace function public.bump_funnel(p_event text, p_source text, p_country text)
returns void
language sql
security definer
set search_path = ''
as $$
  insert into public.funnel_daily as f (event, source, country, count)
  values (p_event, p_source, p_country, 1)
  on conflict (day, event, source, country) do update set count = f.count + 1;
$$;

revoke all on function public.bump_funnel(text, text, text) from public, anon, authenticated;
grant execute on function public.bump_funnel(text, text, text) to service_role;
