// Aviso por mail al equipo cuando alguien escribe (30/12/2026, Facu: "necesito
// que la gente me escriba a soporte"). Antes solo se veía entrando al panel.
// Usa la misma casilla que las alertas de error, salvo que exista
// SUPPORT_ALERT_EMAIL (admite varias separadas por coma). Best-effort: si el
// mail falla, el mensaje ya quedó guardado en el panel.
export async function sendInboxAlert(params: { subject: string; lines: (string | null | undefined)[]; replyTo?: string | null }) {
  const apiKey = process.env.RESEND_API_KEY;
  const to = (process.env.SUPPORT_ALERT_EMAIL || process.env.ERROR_ALERT_EMAIL || "")
    .split(",").map((e) => e.trim()).filter(Boolean);
  if (!apiKey || to.length === 0) return;
  try {
    const { Resend } = await import("resend");
    const { error } = await new Resend(apiKey).emails.send({
      from: process.env.RESEND_FROM_EMAIL || "MaintlyQR <onboarding@resend.dev>",
      to,
      subject: params.subject.replace(/[\r\n]+/g, " ").slice(0, 150),
      text: params.lines.filter(Boolean).join("\n"),
      // Si dejó un email, alcanza con tocar "Responder".
      ...(params.replyTo && /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(params.replyTo) ? { replyTo: params.replyTo } : {}),
    });
    if (error) console.error("[inboxAlert]", error);
  } catch (err) {
    console.error("[inboxAlert]", err);
  }
}
