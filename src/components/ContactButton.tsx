"use client";

import { useState } from "react";
import ContactUsModal from "@/components/ContactUsModal";

// Botón que abre el formulario de contacto (en vez de un "mailto:", que no
// hace nada en las computadoras sin programa de mail).
export default function ContactButton({ className, children }: { className?: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={className}>{children}</button>
      <ContactUsModal open={open} onClose={() => setOpen(false)} source="support" />
    </>
  );
}
