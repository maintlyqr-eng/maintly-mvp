import type { Metadata } from "next";

// Perfil de un Maintler (puede tener teléfono y mail): se abre con su enlace,
// pero no aparece en Google.
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function MaintlerLayout({ children }: { children: React.ReactNode }) {
  return children;
}
