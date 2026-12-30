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

export default function GoogleSignInButton({
  onStart,
  onError,
  fallback,
}: {
  /** Google ya devolvió la credencial y se está por abrir la sesión. */
  onStart: () => void;
  onError: () => void;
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
      setMode("google");
    }
    init().catch(() => { if (active) setMode("fallback"); });
    return () => { active = false; abort.abort(); };
  }, [locale]);

  if (mode === "fallback") return <>{fallback}</>;
  return (
    <div className="relative min-h-[44px]">
      {mode === "loading" && <div aria-hidden="true" className="absolute inset-0 rounded-md bg-white/80 border border-zinc-300 animate-pulse" />}
      {/* color-scheme: sin esto el marco de Google pinta un recuadro blanco sobre fondo oscuro. */}
      <div ref={boxRef} className="w-full flex justify-center" style={{ colorScheme: "light" }} />
    </div>
  );
}
