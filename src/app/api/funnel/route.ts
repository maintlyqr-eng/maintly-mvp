import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";
import { geoFromRequest } from "@/lib/geo";

// Suma 1 al contador del día (migración 062). Público a propósito: lo llaman
// visitantes sin cuenta. Solo acepta valores de estas listas, así que lo peor
// que puede hacer un abuso es inflar un contador, no llenar la base.
const EVENTS = new Set(["demo_view", "demo_10s", "demo_touch", "demo_try", "demo_cta", "feedback_sent", "home_cta", "register_view", "register_submit", "code_shown", "google_used", "account_ready"]);
const SOURCES = new Set(["demo", "home", "sticker", "other"]);

export async function POST(req: NextRequest) {
  // Las vistas previas de Vercel usan la misma base: no ensuciar los números.
  if (process.env.VERCEL_ENV === "preview" || process.env.NODE_ENV !== "production") return NextResponse.json({ ok: false, skipped: true });
  const body = await req.json().catch(() => null);
  const event = body?.event;
  if (typeof event !== "string" || !EVENTS.has(event)) return NextResponse.json({ ok: false }, { status: 400 });
  const source = typeof body.source === "string" && SOURCES.has(body.source) ? body.source : "other";
  const country = geoFromRequest(req).country;
  const { error } = await getSupabaseAdmin().rpc("bump_funnel", {
    p_event: event,
    p_source: source,
    p_country: country && /^[A-Z]{2}$/.test(country) ? country : "",
  });
  if (error) console.error("[funnel]", event, error.message);
  return NextResponse.json({ ok: !error });
}
