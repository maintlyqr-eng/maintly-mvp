// Medición del recorrido demo → registro → cuenta (migración 062). Solo suma
// contadores por día: no manda ni guarda identificadores, IP, nombre ni email.
// Cada paso cuenta una vez por pestaña. Best-effort: nunca rompe la página.
export type FunnelEvent = "demo_view" | "demo_10s" | "demo_touch" | "demo_try" | "demo_cta" | "feedback_sent" | "home_cta" | "register_view" | "register_submit" | "code_shown" | "google_used" | "account_ready";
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

// Interés real en el demo: si lo tuvo a la vista 10 segundos y si tocó o
// recorrió la página. Devuelve la función que corta la medición.
export function watchDemo(): () => void {
  let seconds = 0;
  const timer = window.setInterval(() => {
    if (document.visibilityState !== "visible") return;
    seconds += 1;
    if (seconds >= 10) {
      window.clearInterval(timer);
      trackFunnel("demo_10s");
    }
  }, 1000);
  const events = ["pointerdown", "keydown", "wheel", "touchmove"] as const;
  const stopTouch = () => events.forEach((e) => window.removeEventListener(e, onTouch));
  const onTouch = () => { stopTouch(); trackFunnel("demo_touch"); };
  events.forEach((e) => window.addEventListener(e, onTouch, { passive: true }));
  return () => { window.clearInterval(timer); stopTouch(); };
}
