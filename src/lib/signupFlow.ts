import { safeInternalPath } from "@/lib/safeRedirect";

// Estado del alta que tiene que sobrevivir a una recarga (en el celular, ir a
// leer el mail suele recargar la pestaña) y a la ida y vuelta con Google.
// sessionStorage: se borra solo al cerrar la pestaña.
const PENDING_EMAIL = "maintlyqr_verify_email";
const REDIRECT = "maintlyqr_signup_redirect";

function get(key: string): string | null {
  try { return window.sessionStorage.getItem(key); } catch { return null; }
}
function set(key: string, value: string | null) {
  try {
    if (value) window.sessionStorage.setItem(key, value);
    else window.sessionStorage.removeItem(key);
  } catch {}
}

export const getPendingEmail = () => get(PENDING_EMAIL);
export const setPendingEmail = (email: string | null) => set(PENDING_EMAIL, email);

export const setSignupRedirect = (path: string | null) => set(REDIRECT, safeInternalPath(path));
export function takeSignupRedirect(): string | null {
  const path = safeInternalPath(get(REDIRECT));
  set(REDIRECT, null);
  return path;
}

// "Cuenta nueva" = creada hace menos de 1 hora (lo que dura el código).
export function isNewAccount(createdAt: string | null | undefined): boolean {
  if (!createdAt) return false;
  const age = Date.now() - new Date(createdAt).getTime();
  return age < 60 * 60 * 1000;
}

// Adónde va una cuenta nueva: directo a cargar su primer equipo.
export const WELCOME_PATH = "/dashboard?welcome=1";
