import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";
import { geoFromRequest } from "@/lib/geo";
import { sendInboxAlert } from "@/lib/inboxAlert";

// Mensajes de visitantes sin cuenta: "Hablemos" (portada), Soporte, "Para empresas"
// y el cuadro de opinión del demo. Se guardan en content_reports como "general_inquiry" (se
// ven en Admin → Reportes) y se avisa por mail.
const WINDOW_MIN = 10;
const MAX_PER_WINDOW = 20;

const clean = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const message = clean(body?.message, 3000);
  const name = clean(body?.name, 120);
  const contact = clean(body?.contact, 200);
  const fromDemo = body?.source === "demo";
  const fromBusiness = body?.source === "business";
  if (!message) return NextResponse.json({ ok: false }, { status: 400 });

  const admin = getSupabaseAdmin();
  const since = new Date(Date.now() - WINDOW_MIN * 60_000).toISOString();
  const { count } = await admin
    .from("content_reports")
    .select("id", { count: "exact", head: true })
    .eq("report_type", "general_inquiry")
    .gte("created_at", since);
  if ((count ?? 0) >= MAX_PER_WINDOW) return NextResponse.json({ ok: false, reason: "rate_limited" }, { status: 429 });

  const { error } = await admin.from("content_reports").insert({
    report_type: "general_inquiry",
    reporter_name: name || null,
    reporter_contact: contact || null,
    message: fromDemo ? `[Demo] ${message}` : fromBusiness ? `[Empresas] ${message}` : message,
  });
  if (error) {
    console.error("[feedback]", error.message);
    return NextResponse.json({ ok: false }, { status: 500 });
  }

  const geo = geoFromRequest(req);
  await sendInboxAlert({
    subject: `${fromDemo ? "Opinión desde el demo" : fromBusiness ? "Consulta de una empresa" : body?.source === "support" ? "Pedido de ayuda" : "Consulta desde la web"}${name ? ` de ${name}` : ""}`,
    lines: [
      message,
      "",
      `Contacto: ${contact || "no dejó"}`,
      geo.country && `Desde: ${[geo.city, geo.country].filter(Boolean).join(", ")} (aproximado)`,
      "",
      "También está en el panel de admin, en Reportes.",
    ],
    replyTo: contact,
  });
  return NextResponse.json({ ok: true });
}
