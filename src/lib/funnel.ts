// Medición del recorrido demo → registro → cuenta (migración 062). Solo suma
// contadores por día: no manda ni guarda identificadores, IP, nombre ni email.
// Cada paso cuenta una vez por pestaña. Best-effort: nunca rompe la página.
export type FunnelEvent = "demo_view" | "demo_try" | "demo_cta" | "feedback_sent" | "home_cta" | "register_view" | "register_submit" | "code_shown" | "account_ready";
export type FunnelSource = "demo" | "home" | "sticker" | "other";

const SOURCE_KEY = "maintlyqr_funnel_source";

export function setFunnelSource(source: string | null) {
  if (source !== "demo" && source !== "home" && source !== "sticker") return;
  try { window.sessionStorage.setItem(SOURCE_KEY, source); } catch {}
}

export function trackFunnel(event: FunnelEvent) {
  let source: string = "other";
  try {
    const key = `maintlyqr_funnel_${event}`;
    if (window.sessionStorage.getItem(key)) return;
    window.sessionStorage.setItem(key, "1");
    source = window.sessionStorage.getItem(SOURCE_KEY) ?? "other";
  } catch {}
  // keepalive: el pedido termina aunque el clic cambie de página.
  fetch("/api/funnel", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ event, source }),
    keepalive: true,
  }).catch(() => {});
}
