"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale } from "next-intl";
import { supabase } from "@/lib/supabase";

// Botón oficial de Google dentro de la página (Google Identity Services).
//
// 30/12/2026: con el método anterior (redirección), Google mostraba "Ir a
// imfnqrtmrupbytwhmwwy.supabase.co", que parece una estafa. Acá Google habla
// directo con maintlyqr.com y le devuelve a la página una credencial, que
// Supabase valida. Después sigue el listener de sesión de cada página.
//
// `fallback` es el botón con el método anterior. Se usa si Google no carga
// (bloqueadores, red), en la app instalada (las ventanas emergentes no son
// confiables ahí) y fuera de maintlyqr.com (vistas previas, local), porque
// Google solo acepta los orígenes autorizados en Google Cloud.

// Público: identifica a la app, no es un secreto.
const CLIENT_ID = "486523158787-rnmrcu733a48jm4i8ru3ke024j788n1o.apps.googleusercontent.com";
const SCRIPT_SRC = "https://accounts.google.com/gsi/client";
const LOAD_TIMEOUT_MS = 5000;

type GoogleId = {
  initialize: (o: Record<string, unknown>) => void;
  renderButton: (el: HTMLElement, o: Record<string, unknown>) => void;
};
const googleId = () => (window as unknown as { google?: { accounts?: { id?: GoogleId } } }).google?.accounts?.id;

function loadScript(): Promise<void> {
  if (googleId()) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const timer = window.setTimeout(() => reject(new Error("timeout")), LOAD_TIMEOUT_MS);
    const s = document.createElement("script");
    s.src = SCRIPT_SRC;
    s.async = true;
    s.onload = () => { window.clearTimeout(timer); if (googleId()) resolve(); else reject(new Error("gsi")); };
    s.onerror = () => { window.clearTimeout(timer); reject(new Error("load")); };
    document.head.appendChild(s);
  });
}

// La credencial queda atada a este intento: Google firma el hash y Supabase
// lo compara con el valor original.
async function makeNonce(): Promise<{ raw: string; hashed: string }> {
  const raw = Array.from(crypto.getRandomValues(new Uint8Array(32)), (b) => b.toString(16).padStart(2, "0")).join("");
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(raw));
  return { raw, hashed: Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("") };
}

// El Login monta la tarjeta dos veces (celular y escritorio) y oculta una.
// Google admite una sola configuración por página, así que solo se arranca
// cuando el botón se ve.
function whenVisible(el: HTMLElement, signal: AbortSignal): Promise<void> {
  if (el.clientWidth > 0) return Promise.resolve();
  return new Promise((resolve) => {
    const ro = new ResizeObserver(() => { if (el.clientWidth > 0) { ro.disconnect(); resolve(); } });
    ro.observe(el);
    signal.addEventListener("abort", () => ro.disconnect());
  });
}

// Google dibuja primero un botón provisorio en inglés y después lo cambia por
// el definitivo (un iframe, en el idioma de la persona). Espera a que el
// provisorio ya no se vea; como mucho 4 segundos.
async function whenSettled(box: HTMLElement): Promise<void> {
  const start = Date.now();
  while (Date.now() - start < 4000) {
    const iframe = box.querySelector("iframe");
    const temporary = box.querySelector<HTMLElement>("[role=button]");
    if (iframe && iframe.offsetHeight > 0 && !temporary?.offsetHeight) break;
    await new Promise((done) => window.setTimeout(done, 80));
  }
  // Un respiro para que el iframe termine de pintar.
  await new Promise((done) => window.setTimeout(done, 200));
}

export default function GoogleSignInButton({
  onStart,
  onError,
  label,
  fallback,
}: {
  /** Google ya devolvió la credencial y se está por abrir la sesión. */
  onStart: () => void;
  onError: () => void;
  /** "Continuar con Google", en el idioma de la página. */
  label: string;
  fallback: React.ReactNode;
}) {
  const locale = useLocale();
  const boxRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<"loading" | "google" | "fallback">("loading");
  // Google guarda la función una sola vez: el ref le da siempre la actual.
  const handlers = useRef({ onStart, onError });
  useEffect(() => { handlers.current = { onStart, onError }; });

  useEffect(() => {
    let active = true;
    const abort = new AbortController();
    async function init() {
      const standalone = window.matchMedia("(display-mode: standalone), (display-mode: window-controls-overlay)").matches;
      if (standalone || !/(^|\.)maintlyqr\.com$/.test(window.location.hostname)) throw new Error("fallback");
      const box = boxRef.current;
      if (box) await whenVisible(box, abort.signal);
      const [nonce] = await Promise.all([makeNonce(), loadScript()]);
      const id = googleId();
      if (!active || !id || !box) return;
      id.initialize({
        client_id: CLIENT_ID,
        nonce: nonce.hashed,
        callback: async ({ credential }: { credential: string }) => {
          handlers.current.onStart();
          const { error } = await supabase.auth.signInWithIdToken({ provider: "google", token: credential, nonce: nonce.raw });
          if (error) {
            console.error("google sign-in failed", error.message);
            handlers.current.onError();
          }
        },
      });
      id.renderButton(box, {
        type: "standard", theme: "outline", size: "large", text: "continue_with", shape: "rectangular",
        logo_alignment: "center", locale, width: Math.min(400, Math.floor(box.clientWidth)),
      });
      await whenSettled(box);
      if (active) setMode("google");
    }
    init().catch(() => { if (active) setMode("fallback"); });
    return () => { active = false; abort.abort(); };
  }, [locale]);

  if (mode === "fallback") return <>{fallback}</>;
  return (
    <div className="relative min-h-[44px]">
      {/* color-scheme: sin esto el marco de Google pinta un recuadro blanco sobre fondo oscuro. */}
      <div ref={boxRef} className={`w-full flex justify-center ${mode === "google" ? "" : "opacity-0"}`} style={{ colorScheme: "light" }} />
      {/* Mientras carga se ve esta copia quieta, igual al botón final. Deja
          pasar el clic, así que si el de Google ya está abajo, funciona. */}
      {mode === "loading" && (
        <div aria-hidden="true" className="absolute inset-x-0 top-0 mx-auto max-w-[400px] h-10 flex items-center justify-center gap-2 rounded-[4px] border border-[#dadce0] bg-white text-[14px] font-medium text-[#3c4043] pointer-events-none">
          <GoogleLogo />
          {label}
        </div>
      )}
    </div>
  );
}

function GoogleLogo() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18">
      <path fill="#4285F4" d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84c-.21 1.13-.84 2.08-1.8 2.72v2.26h2.92c1.7-1.57 2.68-3.88 2.68-6.62z" />
      <path fill="#34A853" d="M9 18c2.43 0 4.47-.81 5.96-2.18l-2.92-2.26c-.81.54-1.84.86-3.04.86-2.34 0-4.32-1.58-5.03-3.71H.96v2.33C2.44 15.98 5.48 18 9 18z" />
      <path fill="#FBBC05" d="M3.97 10.71c-.18-.54-.28-1.71-.28-1.71s.1-1.17.28-1.71V4.96H.96C.35 6.18 0 7.55 0 9s.35 2.82.96 4.04l3.01-2.33z" />
      <path fill="#EA4335" d="M9 3.58c1.32 0 2.5.45 3.44 1.35l2.58-2.58C13.46.89 11.43 0 9 0 5.48 0 2.44 2.02.96 4.96l3.01 2.33C4.68 5.16 6.66 3.58 9 3.58z" />
    </svg>
  );
}
