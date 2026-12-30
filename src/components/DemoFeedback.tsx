"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { CheckCircle2 } from "lucide-react";
import { trackFunnel } from "@/lib/funnel";

// Cuadro de opinión del demo: una opción de un toque y, si quieren, texto y
// contacto. El contacto es opcional a propósito: importa saber qué falta,
// aunque la persona no quiera dejar sus datos.
const REASONS = ["unclear", "stickers", "fleet", "features"] as const;

export default function DemoFeedback() {
  const t = useTranslations("DemoFeedback");
  const [reason, setReason] = useState<(typeof REASONS)[number] | null>(null);
  const [text, setText] = useState("");
  const [contact, setContact] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (state === "sending") return;
    const message = [reason && t(`reason_${reason}`), text.trim()].filter(Boolean).join(": ");
    if (!message) return;
    setState("sending");
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ source: "demo", message, contact }),
      });
      if (!res.ok) throw new Error();
      trackFunnel("feedback_sent");
      setState("sent");
    } catch {
      setState("error");
    }
  }

  if (state === "sent") {
    return (
      <div role="status" className="order-5 bg-white rounded-2xl border border-zinc-200 shadow-sm px-5 py-6 flex items-center gap-3">
        <CheckCircle2 size={22} className="text-emerald-600 shrink-0" />
        <p className="text-[14px] lg:text-[15px] font-semibold text-zinc-800">{contact.trim() ? t("thanksContact") : t("thanks")}</p>
      </div>
    );
  }

  const open = reason !== null;
  return (
    <form onSubmit={send} className="order-5 bg-white rounded-2xl border border-zinc-200 shadow-sm px-5 py-5 lg:py-4">
      <h2 className="text-[15px] lg:text-[16px] font-black text-zinc-900">{t("title")}</h2>
      <p className="text-[13px] text-zinc-500 mt-1 mb-4 lg:mt-0.5 lg:mb-3">{t("desc")}</p>
      <div className="flex flex-wrap gap-2 lg:grid lg:grid-cols-2">
        {REASONS.map((r) => (
          <button
            key={r}
            type="button"
            aria-pressed={reason === r}
            onClick={() => setReason(r)}
            className={`px-3.5 lg:px-2 py-2.5 lg:py-2 rounded-xl text-[13px] lg:text-[12px] font-semibold border transition-colors ${reason === r ? "bg-zinc-900 text-white border-zinc-900" : "bg-white text-zinc-700 border-zinc-300 hover:border-zinc-500"}`}
          >
            {t(`reason_${r}`)}
          </button>
        ))}
      </div>
      {open && (
        <div className="mt-4 space-y-3">
          <div>
            <label htmlFor="demo-feedback-text" className="text-[13px] font-bold text-zinc-700">{t("textLabel")}</label>
            <textarea id="demo-feedback-text" rows={2} maxLength={2000} value={text} onChange={(e) => setText(e.target.value)} className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2.5 text-[16px] lg:text-[14px] text-zinc-900 outline-none focus:border-red-500 resize-none" />
          </div>
          <div>
            <label htmlFor="demo-feedback-contact" className="text-[13px] font-bold text-zinc-700">{t("contactLabel")}</label>
            <input id="demo-feedback-contact" type="text" maxLength={200} autoComplete="email" value={contact} onChange={(e) => setContact(e.target.value)} className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2.5 text-[16px] lg:text-[14px] text-zinc-900 outline-none focus:border-red-500" />
          </div>
          {state === "error" && <p role="alert" className="text-[13px] text-red-600">{t("error")}</p>}
          <button type="submit" disabled={state === "sending"} className="bg-zinc-900 hover:bg-zinc-700 disabled:opacity-60 text-white font-bold px-5 py-3 rounded-xl text-[14px] transition-colors">
            {state === "sending" ? t("sending") : t("send")}
          </button>
        </div>
      )}
    </form>
  );
}
