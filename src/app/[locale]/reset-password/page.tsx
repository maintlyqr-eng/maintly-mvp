"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Mail, Lock, Eye, EyeOff, AlertCircle, ArrowLeft } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { supabase } from "@/lib/supabase";
import { AUTH_INPUT_CLASS, AUTH_PRIMARY_CLASS } from "@/lib/authStyles";

// Recuperar contraseña (30/12/2026: el link del Login era un href="#" que no
// hacía nada). Tres pasos en la misma página:
//   request → se pide el email y Supabase manda un enlace.
//   new     → el enlace vuelve acá con la sesión iniciada: contraseña nueva.
//   done    → se cierra la sesión y se entra desde el Login, que es donde se
//             revisa si la cuenta está suspendida o eliminada.
// Si Supabase no tiene esta dirección en su lista de permitidas, el enlace cae
// en la portada, que reenvía para acá (ver src/app/[locale]/page.tsx).

const RESEND_SECONDS = 60;
type Step = "loading" | "request" | "sent" | "new" | "done";

export default function ResetPasswordPage() {
  const t = useTranslations("ResetPasswordPage");
  const [step, setStep] = useState<Step>("loading");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    // El enlace vencido vuelve con #error_code=... en vez de una sesión.
    const linkFailed = window.location.hash.includes("error") || new URLSearchParams(window.location.search).has("expired");
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!active) return;
      if (session && !linkFailed) { setStep("new"); return; }
      if (linkFailed) setError(t("linkExpiredError"));
      setStep("request");
    });
    return () => { active = false; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (cooldown <= 0) return;
    const id = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(id);
  }, [cooldown]);

  async function sendLink() {
    if (busy) return;
    setError("");
    setBusy(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: window.location.origin + window.location.pathname,
    });
    setBusy(false);
    if (error) {
      setError(error.code === "over_email_send_rate_limit" || error.code === "over_request_rate_limit" ? t("rateLimitError") : t("genericError"));
      return;
    }
    setCooldown(RESEND_SECONDS);
    setStep("sent");
  }

  async function savePassword() {
    if (busy) return;
    setError("");
    if (password.length < 6) { setError(t("tooShortError")); return; }
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    if (error) {
      setBusy(false);
      setError(error.code === "same_password" ? t("samePasswordError") : error.code === "weak_password" ? t("weakPasswordError") : t("genericError"));
      return;
    }
    // Cierra la sesión en todos los dispositivos: si alguien más tenía
    // acceso, lo pierde.
    await supabase.auth.signOut();
    setBusy(false);
    setPassword("");
    setStep("done");
  }

  const errorBox = error && (
    <div role="alert" className="mb-4 rounded-xl bg-red-500/10 border border-red-500/40 px-3 py-2.5 flex items-start gap-2 text-[13px] text-red-200">
      <AlertCircle size={15} className="shrink-0 mt-[2px]" />
      <span>{error}</span>
    </div>
  );
  const title = "text-[24px] font-black leading-tight";
  const text = "text-[14px] text-zinc-400 mt-2 mb-5 leading-relaxed";

  return (
    <main className="min-h-dvh bg-carbon text-white flex items-start sm:items-center justify-center px-4 py-6 sm:py-10">
      <div className="w-full max-w-[440px]">
        <Link href="/" className="block w-fit mx-auto mb-5" aria-label="MaintlyQR">
          <Image src="/images/register-wordmark.webp" alt="MaintlyQR" width={892} height={175} priority className="h-10 w-auto" />
        </Link>

        <div className="bg-carbon-light rounded-3xl shadow-industrial-dark px-5 py-6 sm:px-8 sm:py-8">
          {step === "loading" && (
            <div className="py-10 flex justify-center"><div className="w-7 h-7 border-4 border-red-600 border-t-transparent rounded-full animate-spin" /></div>
          )}

          {step === "request" && (
            <form onSubmit={(e) => { e.preventDefault(); sendLink(); }}>
              <h1 className={title}>{t("requestTitle")}</h1>
              <p className={text}>{t("requestDesc")}</p>
              <label htmlFor="reset-email" className="text-[13px] font-bold text-zinc-300">{t("emailLabel")}</label>
              <div className="relative mt-1.5 mb-4">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" />
                <input id="reset-email" name="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder={t("emailPlaceholder")} className={AUTH_INPUT_CLASS} />
              </div>
              {errorBox}
              <button type="submit" disabled={busy} className={AUTH_PRIMARY_CLASS}>{busy ? t("sending") : t("sendButton")}</button>
            </form>
          )}

          {step === "sent" && (
            <div>
              <h1 className={title}>{t("sentTitle")}</h1>
              <p className={text}>
                {t("sentDesc")} <strong className="block text-white [overflow-wrap:anywhere]">{email.trim()}</strong>
              </p>
              <p className="text-[13px] text-zinc-400 mb-4 leading-relaxed">{t("spamHint")}</p>
              {errorBox}
              <button type="button" onClick={sendLink} disabled={busy || cooldown > 0} className="text-[13px] font-bold text-red-400 hover:text-red-300 disabled:text-zinc-500 py-2">
                {cooldown > 0 ? t("resendIn", { seconds: cooldown }) : t("resend")}
              </button>
            </div>
          )}

          {step === "new" && (
            <form onSubmit={(e) => { e.preventDefault(); savePassword(); }}>
              <h1 className={title}>{t("newTitle")}</h1>
              <p className={text}>{t("newDesc")}</p>
              <label htmlFor="reset-password" className="text-[13px] font-bold text-zinc-300">{t("newLabel")}</label>
              <div className="relative mt-1.5 mb-4">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" />
                <input id="reset-password" name="new-password" type={showPassword ? "text" : "password"} autoComplete="new-password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder={t("newPlaceholder")} className={AUTH_INPUT_CLASS} />
                <button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? t("hidePassword") : t("showPassword")} className="absolute right-1 top-1/2 -translate-y-1/2 p-2.5 text-zinc-400 hover:text-zinc-200">
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
              {errorBox}
              <button type="submit" disabled={busy} className={AUTH_PRIMARY_CLASS}>{busy ? t("saving") : t("saveButton")}</button>
            </form>
          )}

          {step === "done" && (
            <div>
              <h1 className={title}>{t("doneTitle")}</h1>
              <p className={text}>{t("doneDesc")}</p>
              <Link href="/login" className={`block text-center ${AUTH_PRIMARY_CLASS}`}>{t("goToLogin")}</Link>
            </div>
          )}
        </div>

        {step !== "done" && (
          <p className="text-[13px] text-zinc-400 mt-5">
            <Link href="/login" className="flex items-center justify-center gap-1.5 hover:text-white"><ArrowLeft size={14} />{t("backToLogin")}</Link>
          </p>
        )}
      </div>
    </main>
  );
}
