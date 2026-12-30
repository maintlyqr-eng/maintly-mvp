-- Más detalle del recorrido (Facu, 30/12/2026: "encontrar por qué alguien
-- entra a ver el demo y no entra a la plataforma"):
--   demo_10s     tuvo el demo a la vista al menos 10 segundos (descarta robots y rebotes)
--   demo_touch   tocó o recorrió la página
--   google_used  eligió Google en el registro
-- Siguen siendo contadores por día, sin datos de personas.
alter table public.funnel_daily drop constraint if exists funnel_daily_event_check;
alter table public.funnel_daily add constraint funnel_daily_event_check check (event in (
  'demo_view','demo_10s','demo_touch','demo_try','demo_cta','feedback_sent','home_cta',
  'register_view','register_submit','code_shown','google_used','account_ready'
));
