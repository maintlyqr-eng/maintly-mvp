import { NextRequest, NextResponse } from "next/server";
import { getMechanicIdFromRequest } from "@/lib/mechanicAuth";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";
import { sendInboxAlert } from "@/lib/inboxAlert";

// Aviso por mail cuando un Maintler escribe en el chat de soporte. El texto
// sale de la base, no del pedido. Un solo mail por tanda: si ya había escrito
// en los últimos 10 minutos, no se manda otro.
export async function POST(req: NextRequest) {
  const mechanicId = await getMechanicIdFromRequest(req);
  if (!mechanicId) return NextResponse.json({ ok: false }, { status: 401 });

  const admin = getSupabaseAdmin();
  const since = new Date(Date.now() - 10 * 60_000).toISOString();
  const { data: recent } = await admin
    .from("support_messages")
    .select("body")
    .eq("mechanic_id", mechanicId)
    .eq("from_admin", false)
    .gte("created_at", since)
    .order("created_at", { ascending: false })
    .limit(2);
  if (!recent || recent.length !== 1) return NextResponse.json({ ok: true, skipped: true });

  const { data: m } = await admin.from("mechanics").select("name, email").eq("id", mechanicId).maybeSingle();
  await sendInboxAlert({
    subject: `${m?.name || "Un Maintler"} escribió a soporte`,
    lines: [recent[0].body as string, "", `De: ${m?.name ?? "sin nombre"} (${m?.email ?? "sin email"})`, "", "Respondé desde el panel de admin, en Soporte, así le llega en su chat."],
    replyTo: m?.email as string | null,
  });
  return NextResponse.json({ ok: true });
}
