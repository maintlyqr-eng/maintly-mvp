import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";

// Fires the welcome email for a brand-new mechanic account. Called
// client-side from src/app/register/page.tsx right after supabase.auth
// .signUp() resolves (fire-and-forget — a failed/slow email must never
// block or break the signup flow itself).
//
// Needs one env var to actually send anything: RESEND_API_KEY (get one free
// at resend.com, no credit card needed for the free tier). Without it, this
// route no-ops and logs a warning server-side instead of erroring, so
// signup keeps working even before email is set up.
//
// RESEND_FROM_EMAIL: remitente de un dominio verificado en Resend, hoy
// "MaintlyQR <support@maintlyqr.com>" (dominio verificado el 21/09/2026).
// Si falta, cae a onboarding@resend.dev, que Resend SOLO acepta para
// mandarle al dueño de la cuenta -- esa fue la causa del 403 silencioso con
// el primer usuario externo. Dejar siempre configurada en Vercel.

export async function POST(req: NextRequest) {
  const payload = await req.json().catch(() => ({}));
  const { email, locale } = payload ?? {};
  const copy = COPY[locale as keyof typeof COPY] ?? COPY.en;

  if (!email || typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Missing or invalid email." }, { status: 400 });
  }

  // Migración 049 (21/10/2026): este endpoint era público sin ninguna
  // protección. Ahora solo manda si el email corresponde a una cuenta de
  // mechanics creada hace menos de 1 hora que todavía no recibió el
  // mail, y lo marca al mandarlo (una sola vez por cuenta). El nombre sale
  // de la base, no del body. Se responde 200 genérico en los casos
  // rechazados para no revelar qué emails tienen cuenta.
  const admin = getSupabaseAdmin();
  const { data: mech } = await admin
    .from("mechanics")
    .select("id, name, email, created_at, welcome_email_sent_at")
    .ilike("email", email)
    .is("deleted_at", null)
    .maybeSingle();

  if (!mech) return NextResponse.json({ ok: true, skipped: true });
  if (mech.welcome_email_sent_at) return NextResponse.json({ ok: true, skipped: true });
  const ageMs = Date.now() - new Date(mech.created_at as string).getTime();
  // 1 hora (antes 15 min): el usuario puede tardar en buscar el código.
  if (!(ageMs >= 0 && ageMs < 60 * 60 * 1000)) return NextResponse.json({ ok: true, skipped: true });
  // La fila de mechanics existe desde el alta, antes de confirmar el email:
  // nunca escribirle a una dirección que nadie confirmó.
  const { data: authUser } = await admin.auth.admin.getUserById(mech.id as string);
  if (!authUser?.user?.email_confirmed_at) return NextResponse.json({ ok: true, skipped: true });

  // Marcar ANTES de mandar: si dos pedidos llegan a la vez (registro +
  // listener de auth), solo uno pasa este update condicional.
  const { data: claimed } = await admin
    .from("mechanics")
    .update({ welcome_email_sent_at: new Date().toISOString() })
    .eq("id", mech.id)
    .is("welcome_email_sent_at", null)
    .select("id")
    .maybeSingle();
  if (!claimed) return NextResponse.json({ ok: true, skipped: true });

  const name = mech.name as string | null;
  const to = (mech.email as string) || email;

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.warn("[send-welcome-email] RESEND_API_KEY is not set — skipping welcome email for", to);
    return NextResponse.json({ ok: true, skipped: true });
  }

  const firstName = typeof name === "string" && name.trim() ? name.trim().split(" ")[0] : "";
  const from = process.env.RESEND_FROM_EMAIL || "MaintlyQR <onboarding@resend.dev>";

  try {
    const { Resend } = await import("resend");
    const resend = new Resend(apiKey);

    const { error } = await resend.emails.send({
      from,
      to,
      subject: copy.subject,
      html: renderWelcomeEmailHtml(copy, firstName),
      text: renderWelcomeEmailText(copy, firstName),
    });

    if (error) {
      console.error("[send-welcome-email] Resend error:", error);
      return NextResponse.json({ error: "Failed to send email." }, { status: 502 });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[send-welcome-email] Unexpected error:", err);
    return NextResponse.json({ error: "Failed to send email." }, { status: 500 });
  }
}

// Mail de bienvenida en el idioma del registro (30/12/2026; antes, solo inglés).
type Copy = { subject: string; hello: string; intro: string; first: string; tip1: string; tip2: string; button: string; help: string };
const COPY: Record<"en" | "es" | "pt", Copy> = {
  en: {
    subject: "Welcome to MaintlyQR",
    hello: "Welcome",
    intro: "Every machine you add gets its own QR code. Anyone who scans it sees its full maintenance history, with no app and no account.",
    first: "Two things to try first:",
    tip1: "Add your first machine from Assets.",
    tip2: "Print blank stickers from QR Codes and assign them later.",
    button: "Go to your dashboard",
    help: "What should MaintlyQR do for you that it does not do yet? Reply to this email and tell us. We build with what our users ask for.",
  },
  es: {
    subject: "Te damos la bienvenida a MaintlyQR",
    hello: "Hola",
    intro: "Cada equipo que agregás tiene su propio código QR. Cualquiera que lo escanee ve su historial de mantenimiento completo, sin app y sin cuenta.",
    first: "Dos cosas para empezar:",
    tip1: "Agregá tu primer equipo desde Activos.",
    tip2: "Imprimí stickers en blanco desde Códigos QR y asignalos más adelante.",
    button: "Ir a tu panel",
    help: "¿Qué te gustaría que haga MaintlyQR y todavía no hace? Respondé este mail y contanos. Lo mejoramos con lo que piden quienes lo usan.",
  },
  pt: {
    subject: "Boas-vindas à MaintlyQR",
    hello: "Olá",
    intro: "Cada equipamento que você adiciona tem seu próprio código QR. Quem o escaneia vê o histórico completo de manutenção, sem app e sem conta.",
    first: "Duas coisas para começar:",
    tip1: "Adicione seu primeiro equipamento em Ativos.",
    tip2: "Imprima adesivos em branco em Códigos QR e atribua depois.",
    button: "Ir para o seu painel",
    help: "O que você gostaria que a MaintlyQR fizesse e ainda não faz? Responda este email e conte. Melhoramos com o que os usuários pedem.",
  },
};

function greeting(c: Copy, firstName: string): string {
  return firstName ? `${c.hello}, ${firstName}!` : `${c.hello}!`;
}

function renderWelcomeEmailText(c: Copy, firstName: string): string {
  return `${greeting(c, firstName)}

${c.intro}

${c.first}
- ${c.tip1}
- ${c.tip2}

${c.button}: https://www.maintlyqr.com/dashboard

${c.help}

MaintlyQR`;
}

function renderWelcomeEmailHtml(c: Copy, firstName: string): string {
  return `<!DOCTYPE html>
<html>
  <body style="margin:0;padding:0;background-color:#f4f4f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f4f4f5;padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="480" cellpadding="0" cellspacing="0" style="background-color:#ffffff;border-radius:16px;overflow:hidden;max-width:480px;width:100%;">
            <tr>
              <td style="background-color:#dc2626;padding:28px 32px;">
                <span style="color:#ffffff;font-size:20px;font-weight:900;letter-spacing:0.02em;">MaintlyQR</span>
              </td>
            </tr>
            <tr>
              <td style="padding:32px;">
                <h1 style="margin:0 0 16px;font-size:22px;font-weight:900;color:#18181b;">${escapeHtml(greeting(c, firstName))}</h1>
                <p style="margin:0 0 16px;font-size:14px;line-height:1.6;color:#3f3f46;">
                  ${c.intro}
                </p>
                <p style="margin:0 0 8px;font-size:14px;line-height:1.6;color:#3f3f46;font-weight:700;">
                  ${c.first}
                </p>
                <ul style="margin:0 0 24px;padding-left:20px;font-size:14px;line-height:1.7;color:#3f3f46;">
                  <li>${c.tip1}</li>
                  <li>${c.tip2}</li>
                </ul>
                <a href="https://www.maintlyqr.com/dashboard" style="display:inline-block;background-color:#dc2626;color:#ffffff;text-decoration:none;font-weight:700;font-size:13px;letter-spacing:0.03em;text-transform:uppercase;padding:12px 24px;border-radius:10px;">
                  ${c.button}
                </a>
                <p style="margin:28px 0 0;font-size:13px;line-height:1.6;color:#71717a;">
                  ${c.help}
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] as string));
}
