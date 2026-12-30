"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { CheckCircle2 } from "lucide-react";

const FIELD = "w-full bg-zinc-50 border border-zinc-200 focus:border-red-400 focus:bg-white rounded-xl px-4 py-3 text-[14px] text-zinc-900 placeholder-zinc-400 outline-none transition-all";
const LABEL = "text-[13px] font-bold text-zinc-700 mb-1.5 block";

// Consulta de empresas: se guarda en Reportes y avisa por mail (/api/feedback).
export default function BusinessForm() {
  const t = useTranslations("BusinessPage");
  const tc = useTranslations("ContactUsModal");
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [message, setMessage] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (state === "sending") return;
    if (!contact.trim()) return setError(tc("errorContactRequired"));
    if (!message.trim()) return setError(tc("errorMessageRequired"));
    setError("");
    setState("sending");
    const ok = await fetch("/api/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ source: "business", name, contact, message }),
    }).then((r) => r.ok).catch(() => false);
    setState(ok ? "sent" : "idle");
    if (!ok) setError(tc("errorSaving"));
  }

  if (state === "sent") {
    return (
      <div role="status" className="rounded-2xl border border-green-200 bg-green-50 p-8 text-center">
        <CheckCircle2 size={32} className="text-green-600 mx-auto mb-3" aria-hidden="true" />
        <p className="text-[17px] font-black text-zinc-900 mb-1">{tc("successTitle")}</p>
        <p className="text-[14px] text-zinc-600">{t("sentText")}</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="rounded-2xl border border-zinc-200 bg-white shadow-sm p-6 space-y-4">
      <div>
        <label htmlFor="biz-name" className={LABEL}>{t("nameLabel")}</label>
        <input id="biz-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={120} autoComplete="organization" className={FIELD} />
      </div>
      <div>
        <label htmlFor="biz-contact" className={LABEL}>{tc("contactLabel")}</label>
        <input id="biz-contact" value={contact} onChange={(e) => { setContact(e.target.value); setError(""); }} maxLength={200} placeholder={tc("contactPlaceholder")} className={FIELD} />
      </div>
      <div>
        <label htmlFor="biz-message" className={LABEL}>{t("messageLabel")}</label>
        <textarea id="biz-message" value={message} onChange={(e) => { setMessage(e.target.value); setError(""); }} rows={4} maxLength={3000} placeholder={t("messagePlaceholder")} className={`${FIELD} resize-none`} />
      </div>
      <p role="alert" className={error ? "text-[13px] text-red-600" : "sr-only"}>{error}</p>
      <button type="submit" disabled={state === "sending"} className="w-full bg-red-600 hover:bg-red-500 disabled:opacity-60 text-white font-black py-3.5 rounded-xl text-[15px] transition-all">
        {state === "sending" ? tc("sendingButton") : tc("submitButton")}
      </button>
    </form>
  );
}
