"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations, useLocale } from "next-intl";
import { Mail, Lock, Eye, EyeOff, User, AlertCircle, QrCode, ScanLine, BadgeCheck, ArrowLeft } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { TERMS_VERSION, TERMS_PENDING_STORAGE_KEY } from "@/lib/legal";
import GoogleSignInButton from "@/components/GoogleSignInButton";
import { supabase } from "@/lib/supabase";
import { AUTH_INPUT_CLASS, AUTH_PRIMARY_CLASS } from "@/lib/authStyles";
import { authedFetch } from "@/lib/apiAuth";
import { setFunnelSource, trackFunnel } from "@/lib/funnel";
import { getPendingEmail, setPendingEmail, setSignupRedirect, takeSignupRedirect, isNewAccount, WELCOME_PATH } from "@/lib/signupFlow";

// 30/12/2026 (Facu: "la página de registro es horrible y poco confiable",
// "deberíamos hacer alguna verificación de email"). Google arriba, tres
// campos, y verificación con un código de 6 dígitos sin salir de la página.
//
// El paso del código aparece SOLO si Supabase pide confirmar el email (signUp
// vuelve sin sesión). Si la confirmación está apagada, la cuenta entra
// directo: el mismo código sirve para las dos configuraciones.
//
// La profesión y el certificado ya no se piden acá: están en Configuración.

const CODE_LENGTH = 6;
const RESEND_SECONDS = 60;

export default function RegisterPage() {
  const router = useRouter();
  const t = useTranslations("RegisterPage");
  const locale = useLocale();

  const [step, setStep] = useState<"form" | "code">("form");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const landedRef = useRef(false);

  // Origen de la visita (?from=) y destino después del alta (?redirect=, por
  // ejemplo un sticker en blanco). Si quedó un código pendiente, se retoma.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setFunnelSource(params.get("from"));
    if (params.get("redirect")) setSignupRedirect(params.get("redirect"));
    const pending = getPendingEmail();
    if (pending) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setEmail(pending);
      setStep("code");
    } else {
      trackFunnel("register_view");
    }
  }, []);

  useEffect(() => {
    if (cooldown <= 0) return;
    const id = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(id);
  }, [cooldown]);

  // Único lugar donde "aterriza" una sesión, venga de Google, del código o de
  // un alta sin confirmación.
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session || landedRef.current) return;
      landedRef.current = true;
      // setTimeout: consultar Supabase dentro del propio callback puede
      // trabar al cliente (espera el mismo candado de sesión).
      setTimeout(async () => {
        const uid = session.user.id;
        const { data: m } = await supabase
          .from("mechanics")
          .select("suspended, deleted_at, terms_accepted_at, created_at")
          .eq("id", uid)
          .maybeSingle();

        if (m?.deleted_at || m?.suspended) {
          await supabase.auth.signOut();
          landedRef.current = false;
          setPendingEmail(null);
          setStep("form");
          setLoading(false);
          setGoogleLoading(false);
          setError(m.deleted_at ? t("deletedError") : t("suspendedError"));
          return;
        }

        // Constancia de Términos (migración 048): con email viene en los
        // metadatos de la cuenta; con Google, en localStorage.
        if (m && !m.terms_accepted_at) {
          const meta = session.user.user_metadata as { terms_accepted_at?: string; terms_version?: string } | null;
          let accepted = meta?.terms_accepted_at ?? null;
          try { accepted = accepted ?? window.localStorage.getItem(TERMS_PENDING_STORAGE_KEY); } catch {}
          if (accepted) {
            await supabase.from("mechanics").update({ terms_accepted_at: accepted, terms_version: meta?.terms_version ?? TERMS_VERSION }).eq("id", uid);
          }
        }
        try { window.localStorage.removeItem(TERMS_PENDING_STORAGE_KEY); } catch {}

        const isNew = isNewAccount(m?.created_at);
        if (isNew) {
          trackFunnel("account_ready");
          authedFetch("/api/geo-stamp", { method: "POST", body: JSON.stringify({ kind: "signup" }) }).catch(() => {});
          if (session.user.email) {
            fetch("/api/send-welcome-email", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ email: session.user.email, locale }),
              keepalive: true,
            }).catch(() => {});
          }
        }
        setPendingEmail(null);
        router.push(takeSignupRedirect() ?? (isNew ? WELCOME_PATH : "/dashboard"));
      }, 0);
    });
    return () => subscription.unsubscribe();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router]);

  function authErrorText(err: { code?: string; message: string }): string {
    switch (err.code) {
      case "user_already_exists":
      case "email_exists": return t("emailTakenError");
      case "email_address_invalid":
      case "validation_failed": return t("invalidEmailError");
      case "weak_password": return t("weakPasswordError");
      case "over_email_send_rate_limit":
      case "over_request_rate_limit": return t("rateLimitError");
      case "otp_expired": return t("codeInvalidError");
      default: return t("genericError");
    }
  }

  function markGoogleTerms() {
    try { window.localStorage.setItem(TERMS_PENDING_STORAGE_KEY, new Date().toISOString()); } catch {}
  }

  // Método de respaldo (ver GoogleSignInButton).
  async function startGoogle() {
    setError("");
    markGoogleTerms();
    trackFunnel("google_used");
    setGoogleLoading(true);
    // Sin query string: Supabase compara la dirección contra una lista de
    // permitidas. El origen y el destino ya están en sessionStorage.
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: window.location.origin + window.location.pathname },
    });
    if (error) {
      setGoogleLoading(false);
      setError(t("googleSignInError"));
    }
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (password.length < 6) { setError(t("passwordTooShortError")); return; }
    if (!acceptedTerms) { setError(t("acceptTermsError")); return; }

    setLoading(true);
    trackFunnel("register_submit");
    const cleanEmail = email.trim();
    const { data, error } = await supabase.auth.signUp({
      email: cleanEmail,
      password,
      options: {
        // "locale" define el idioma del mensaje de bienvenida (migración 039)
        // y del mail con el código (supabase/templates/confirmation.html).
        data: { name: name.trim(), locale, terms_accepted_at: new Date().toISOString(), terms_version: TERMS_VERSION },
        emailRedirectTo: window.location.origin + window.location.pathname,
      },
    });

    if (error) {
      setLoading(false);
      setError(authErrorText(error));
      return;
    }
    // Con confirmación activada, Supabase no avisa que el email ya existe:
    // devuelve un usuario sin identidades y no manda ningún código.
    if (data.user && data.user.identities?.length === 0) {
      setLoading(false);
      setError(t("emailTakenError"));
      return;
    }
    // Con sesión sigue el listener de arriba, que lleva al panel.
    if (data.session) return;

    setLoading(false);
    setPassword("");
    setEmail(cleanEmail);
    setPendingEmail(cleanEmail);
    setCooldown(RESEND_SECONDS);
    setStep("code");
    trackFunnel("code_shown");
  }

  async function verifyCode(value: string) {
    if (loading) return;
    setError("");
    setNotice("");
    if (value.length !== CODE_LENGTH) { setError(t("codeLengthError")); return; }
    setLoading(true);
    const { error } = await supabase.auth.verifyOtp({ email, token: value, type: "email" });
    if (error) {
      setLoading(false);
      setCode("");
      setError(authErrorText(error));
    }
    // Sin error: sigue el listener de arriba.
  }

  async function resendCode() {
    setError("");
    setNotice("");
    setCooldown(RESEND_SECONDS);
    const { error } = await supabase.auth.resend({ type: "signup", email });
    if (error) setError(authErrorText(error));
    else setNotice(t("codeResent"));
  }

  function changeEmail() {
    setPendingEmail(null);
    setCode("");
    setError("");
    setNotice("");
    setStep("form");
  }

  const termsLinks = {
    terms: (chunks: React.ReactNode) => <Link href="/terms" target="_blank" className="text-zinc-200 underline hover:text-white">{chunks}</Link>,
    privacy: (chunks: React.ReactNode) => <Link href="/privacy" target="_blank" className="text-zinc-200 underline hover:text-white">{chunks}</Link>,
  };

  const errorBox = error && (
    <div role="alert" className="mb-4 rounded-xl bg-red-500/10 border border-red-500/40 px-3 py-2.5 flex items-start gap-2 text-[13px] text-red-200">
      <AlertCircle size={15} className="shrink-0 mt-[2px]" />
      <span>{error}</span>
    </div>
  );

  return (
    <main className="relative min-h-dvh bg-carbon text-white overflow-x-hidden">
      {/* Fondo de escritorio: cubre toda la pantalla y queda fijo; la tarjeta
          crece sola y, si no entra, la página se desplaza (antes se cortaba). */}
      <div className="hidden lg:block fixed inset-0 z-0">
        <Image src="/images/register-hero-desktop-dark.webp" alt="" fill priority sizes="100vw" className="object-cover object-left" />
      </div>

      <div className="relative z-10 min-h-dvh flex items-start sm:items-center justify-center lg:justify-end gap-10 2xl:gap-16 px-4 py-6 sm:py-10 lg:pr-[6vw]">
        <aside className="hidden xl:block w-[270px] 2xl:w-[360px] shrink-0">
          <p className="text-[28px] 2xl:text-[36px] font-black leading-[1.1] [text-wrap:balance]">{t("asideTitle")}</p>
          <ul className="mt-7 space-y-5 text-[15px] leading-snug text-zinc-300">
            <li className="flex gap-3"><QrCode size={20} className="text-red-500 shrink-0" />{t("benefitQr")}</li>
            <li className="flex gap-3"><ScanLine size={20} className="text-red-500 shrink-0" />{t("benefitScan")}</li>
            <li className="flex gap-3"><BadgeCheck size={20} className="text-red-500 shrink-0" />{t("benefitFree")}</li>
          </ul>
        </aside>

        <div className="w-full max-w-[440px] shrink-0">
          <Link href="/" className="block w-fit mx-auto mb-5" aria-label={t("continueBrowsing")}>
            <Image src="/images/register-wordmark.webp" alt="MaintlyQR" width={892} height={175} priority className="h-10 w-auto" />
          </Link>

          <div className="bg-carbon-light rounded-3xl shadow-industrial-dark px-5 py-6 sm:px-8 sm:py-8">
            {step === "code" ? (
              <form onSubmit={(e) => { e.preventDefault(); verifyCode(code); }}>
                <h1 className="text-[24px] font-black leading-tight">{t("codeTitle")}</h1>
                <p className="text-[14px] text-zinc-400 mt-2 mb-5 leading-relaxed">
                  {t("codeDesc")} <strong className="block text-white [overflow-wrap:anywhere]">{email}</strong>
                </p>
                <label htmlFor="signup-code" className="text-[13px] font-bold text-zinc-300">{t("codeLabel")}</label>
                <input
                  id="signup-code"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  autoFocus
                  maxLength={CODE_LENGTH}
                  value={code}
                  disabled={loading}
                  onChange={(e) => {
                    const v = e.target.value.replace(/\D/g, "").slice(0, CODE_LENGTH);
                    setCode(v);
                    if (v.length === CODE_LENGTH && v !== code) verifyCode(v);
                  }}
                  className="mt-1.5 mb-4 w-full rounded-xl border border-zinc-700 bg-carbon text-white text-center text-[30px] font-black tracking-[0.35em] pl-[0.35em] py-3 outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500/30"
                />
                {errorBox}
                {notice && <p role="status" className="mb-4 text-[13px] text-emerald-300">{notice}</p>}
                <button type="submit" disabled={loading} className={AUTH_PRIMARY_CLASS}>{loading ? t("codeChecking") : t("codeButton")}</button>
                <p className="text-[13px] text-zinc-400 mt-5 leading-relaxed">{t("codeSpamHint")}</p>
                <div className="flex flex-wrap items-center justify-between gap-3 mt-4 text-[13px] font-bold">
                  <button type="button" onClick={changeEmail} className="flex items-center gap-1.5 text-zinc-300 hover:text-white py-2"><ArrowLeft size={14} />{t("codeChangeEmail")}</button>
                  <button type="button" onClick={resendCode} disabled={cooldown > 0} className="text-red-400 hover:text-red-300 disabled:text-zinc-500 py-2">
                    {cooldown > 0 ? t("codeResendIn", { seconds: cooldown }) : t("codeResend")}
                  </button>
                </div>
              </form>
            ) : (
              <>
                <h1 className="text-[24px] sm:text-[26px] font-black leading-tight [text-wrap:balance]">{t("title")}</h1>
                <p className="text-[14px] text-zinc-400 mt-2 mb-5 leading-relaxed">{t("subtitle")}</p>

                {/* Con Google se acepta al continuar: el aviso va pegado al botón y la
                    constancia se guarda igual que con email (migración 048). */}
                <GoogleSignInButton
                  label={t("continueWithGoogle")}
                  onStart={() => { setError(""); setLoading(true); markGoogleTerms(); trackFunnel("google_used"); }}
                  onError={() => { setLoading(false); setError(t("googleSignInError")); }}
                  fallback={
                    <button
                      type="button"
                      onClick={startGoogle}
                      disabled={googleLoading}
                      className="w-full flex items-center justify-center gap-3 bg-white hover:bg-zinc-100 disabled:opacity-60 transition-colors py-[13px] rounded-xl text-[15px] font-semibold text-zinc-800"
                    >
                      <svg width="18" height="18" viewBox="0 0 18 18">
                      <path fill="#4285F4" d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84c-.21 1.13-.84 2.08-1.8 2.72v2.26h2.92c1.7-1.57 2.68-3.88 2.68-6.62z"/>
                      <path fill="#34A853" d="M9 18c2.43 0 4.47-.81 5.96-2.18l-2.92-2.26c-.81.54-1.84.86-3.04.86-2.34 0-4.32-1.58-5.03-3.71H.96v2.33C2.44 15.98 5.48 18 9 18z"/>
                      <path fill="#FBBC05" d="M3.97 10.71c-.18-.54-.28-1.71-.28-1.71s.1-1.17.28-1.71V4.96H.96C.35 6.18 0 7.55 0 9s.35 2.82.96 4.04l3.01-2.33z"/>
                      <path fill="#EA4335" d="M9 3.58c1.32 0 2.5.45 3.44 1.35l2.58-2.58C13.46.89 11.43 0 9 0 5.48 0 2.44 2.02.96 4.96l3.01 2.33C4.68 5.16 6.66 3.58 9 3.58z"/>
                    </svg>
                      {googleLoading ? t("connectingToGoogle") : t("continueWithGoogle")}
                    </button>
                  }
                />
                <p className="text-[12px] text-zinc-400 leading-snug mt-2.5">{t.rich("googleTermsText", termsLinks)}</p>

                <div className="flex items-center gap-3 my-5">
                  <div className="flex-1 h-px bg-zinc-700" />
                  <span className="text-[13px] text-zinc-400">{t("orDivider")}</span>
                  <div className="flex-1 h-px bg-zinc-700" />
                </div>

                <form onSubmit={handleRegister}>
                  <label htmlFor="signup-name" className="text-[13px] font-bold text-zinc-300">{t("fullNameLabel")}</label>
                  <div className="relative mt-1.5 mb-4">
                    <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" />
                    <input id="signup-name" name="name" type="text" autoComplete="name" required value={name} onChange={(e) => setName(e.target.value)} placeholder={t("fullNamePlaceholder")} className={AUTH_INPUT_CLASS} />
                  </div>

                  <label htmlFor="signup-email" className="text-[13px] font-bold text-zinc-300">{t("emailLabel")}</label>
                  <div className="relative mt-1.5 mb-4">
                    <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" />
                    <input id="signup-email" name="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder={t("emailPlaceholder")} className={AUTH_INPUT_CLASS} />
                  </div>

                  <label htmlFor="signup-password" className="text-[13px] font-bold text-zinc-300">{t("passwordLabel")}</label>
                  <div className="relative mt-1.5 mb-4">
                    <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" />
                    <input id="signup-password" name="new-password" type={showPassword ? "text" : "password"} autoComplete="new-password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder={t("passwordPlaceholder")} className={AUTH_INPUT_CLASS} />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? t("hidePassword") : t("showPassword")} className="absolute right-1 top-1/2 -translate-y-1/2 p-2.5 text-zinc-400 hover:text-zinc-200">
                      {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>

                  <label className="flex items-start gap-2.5 mb-5 cursor-pointer select-none">
                    <input type="checkbox" checked={acceptedTerms} onChange={(e) => setAcceptedTerms(e.target.checked)} className="mt-[2px] w-[18px] h-[18px] shrink-0 accent-red-600 cursor-pointer" />
                    <span className="text-[13px] text-zinc-400 leading-snug">{t.rich("acceptTermsLabel", termsLinks)}</span>
                  </label>

                  {errorBox}
                  <button type="submit" disabled={loading} className={AUTH_PRIMARY_CLASS}>{loading ? t("creatingAccount") : t("createAccountButton")}</button>
                </form>

                <p className="text-center text-[14px] text-zinc-400 mt-5">
                  {t("alreadyHaveAccount")}{" "}
                  <Link href="/login" className="text-red-400 hover:text-red-300 font-bold">{t("loginLink")}</Link>
                </p>
              </>
            )}
          </div>

          <p className="text-center text-[13px] text-zinc-400 mt-5">
            <Link href="/" className="hover:text-white underline">{t("continueBrowsing")}</Link>
          </p>
        </div>
      </div>
    </main>
  );
}
