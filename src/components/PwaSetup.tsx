"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

// App instalable y uso sin señal (public/sw.js).
//
// 30/12/2026 — dos arreglos:
//  - Solo se activa para quien usa la app: dentro del panel, con la app
//    instalada o con una sesión guardada. Antes también se activaba en la
//    primera visita de cualquiera, y le bajaba todo el panel por las dudas.
//  - Ya no recarga la página al tomar el control. Eso pasaba siempre en la
//    primera visita, a los pocos segundos, y borraba lo escrito en el
//    registro. No hace falta: las navegaciones van primero a la red, así que
//    la versión nueva entra sola al abrir la siguiente pantalla.

const WARM_KEY = "mly_warm_at";
const WARM_EVERY_MS = 60 * 60 * 1000;
let started = false;

function usesTheApp(pathname: string): boolean {
  if (/^(\/(es|pt))?\/dashboard(\/|$)/.test(pathname)) return true;
  if (window.matchMedia("(display-mode: standalone), (display-mode: window-controls-overlay)").matches) return true;
  try {
    return Object.keys(window.localStorage).some((k) => /^sb-.+-auth-token$/.test(k));
  } catch {
    return false;
  }
}

// Guarda las pantallas del panel para usarlas sin señal (ver warm() en
// sw.js). Como mucho una vez por hora, para no gastar datos del celular.
function warm() {
  if (!navigator.onLine) return;
  try {
    if (Date.now() - Number(window.localStorage.getItem(WARM_KEY) ?? 0) < WARM_EVERY_MS) return;
    window.localStorage.setItem(WARM_KEY, String(Date.now()));
  } catch {}
  const loc = window.location.pathname.match(/^\/(es|pt)(\/|$)/)?.[1];
  const pre = loc ? `/${loc}` : "";
  // Todas las secciones del panel (src/lib/dashboardNav.ts) + sync + login.
  const base = ["/dashboard", "/dashboard/assets", "/dashboard/services", "/dashboard/scheduled", "/dashboard/customers", "/dashboard/qr-codes", "/dashboard/calendar", "/dashboard/reports", "/dashboard/settings", "/dashboard/sync", "/dashboard/messages", "/dashboard/team-chat", "/dashboard/documents", "/login"];
  // Las de arranque primero: son las que se necesitan sí o sí sin señal.
  const pages = pre ? ["/dashboard?source=pwa", "/dashboard", ...base.map((p) => pre + p)] : ["/dashboard?source=pwa", ...base];
  navigator.serviceWorker.ready.then((reg) => reg.active?.postMessage({ type: "WARM", urls: [...pages, "/offline"] }));
  // Módulos que se cargan bajo demanda (QR del activo, lector de QR).
  void import("qr-code-styling").catch(() => {});
  void import("jsqr").catch(() => {});
}

export default function PwaSetup() {
  const pathname = usePathname();
  useEffect(() => {
    if (started || process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    if (!usesTheApp(pathname)) return;
    started = true;
    navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => { /* sin SW: la app sigue andando como web normal */ });
    // Unos segundos después, para no competir con la carga de la página.
    window.setTimeout(warm, 5000);
    window.addEventListener("online", warm);
  }, [pathname]);
  return null;
}
