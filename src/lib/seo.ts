import type { Metadata } from "next";
import { routing, type AppLocale } from "@/i18n/routing";

// Lo que ven los buscadores (Google, Bing, ChatGPT) y las vistas previas de
// WhatsApp o Facebook. Vive acá y no en messages/ para no cargarlo en el
// navegador de cada visitante.
export const SITE_URL = "https://www.maintlyqr.com";
export const DEMO_PATH = "/asset/demogen001";

type Text = { title: string; description: string };

export const SEO_PAGES: Record<string, Record<AppLocale, Text>> = {
  "/": {
    en: { title: "MaintlyQR | Machine service history on a QR code", description: "Stick a QR code on any machine and its full maintenance history opens with a phone camera. Log services, parts and dates. Free, no app to install." },
    es: { title: "MaintlyQR | Historial de service de máquinas con código QR", description: "Un código QR en cada máquina abre su historial de mantenimiento completo desde el celular. Registro de servicios, repuestos y fechas. Gratis y sin instalar nada." },
    pt: { title: "MaintlyQR | Histórico de manutenção de máquinas com QR code", description: "Um QR code em cada máquina abre o histórico completo de manutenção pelo celular. Registro de serviços, peças e datas. Grátis e sem instalar nada." },
  },
  "/product": {
    en: { title: "QR code maintenance log for equipment | MaintlyQR", description: "One QR per machine: service records, parts, dates and who did the work. Printable service report and reminders for the next service." },
    es: { title: "Registro de mantenimiento de equipos con QR | MaintlyQR", description: "Un QR por máquina: servicios, repuestos, fechas y quién hizo el trabajo. Reporte para imprimir y avisos del próximo service." },
    pt: { title: "Registro de manutenção de equipamentos com QR | MaintlyQR", description: "Um QR por máquina: serviços, peças, datas e quem fez o trabalho. Relatório para imprimir e lembretes da próxima manutenção." },
  },
  "/how-it-works": {
    en: { title: "How QR code service history works | MaintlyQR", description: "Stick the QR on the machine, scan it with any phone and read or add service records. See a live example of a generator's history." },
    es: { title: "Cómo funciona el historial de service por QR | MaintlyQR", description: "Se pega el QR en la máquina, se escanea con cualquier celular y se ve o se suma un service. Incluye un ejemplo en vivo de un generador." },
    pt: { title: "Como funciona o histórico de manutenção por QR | MaintlyQR", description: "Cole o QR na máquina, escaneie com qualquer celular e veja ou registre serviços. Inclui um exemplo ao vivo de um gerador." },
  },
  "/industries": {
    en: { title: "Maintenance history for vehicles, generators, HVAC and heavy equipment | MaintlyQR", description: "Service history by QR code for workshops, fleets, generators, air conditioning, electrical, heavy equipment and industrial machines." },
    es: { title: "Historial de mantenimiento para vehículos, generadores, climatización y maquinaria pesada | MaintlyQR", description: "Historial de service por código QR para talleres, flotas, generadores, aire acondicionado, electricidad, maquinaria pesada e industria." },
    pt: { title: "Histórico de manutenção para veículos, geradores, climatização e máquinas pesadas | MaintlyQR", description: "Histórico de manutenção por QR code para oficinas, frotas, geradores, ar-condicionado, elétrica, máquinas pesadas e indústria." },
  },
  "/pricing": {
    en: { title: "Free machine maintenance log | MaintlyQR pricing", description: "Viewing histories, signing up and logging services is free. No credit card." },
    es: { title: "Registro de mantenimiento gratis | Precios de MaintlyQR", description: "Ver historiales, crear la cuenta y cargar servicios es gratis. Sin tarjeta de crédito." },
    pt: { title: "Registro de manutenção grátis | Preços do MaintlyQR", description: "Ver históricos, criar a conta e registrar serviços é grátis. Sem cartão de crédito." },
  },
  "/help": {
    en: { title: "Help Center | How to use MaintlyQR", description: "How to add a machine, print and place its QR code, log services, set reminders and share the maintenance history." },
    es: { title: "Centro de Ayuda | Cómo usar MaintlyQR", description: "Cómo cargar una máquina, imprimir y pegar su código QR, registrar servicios, poner recordatorios y compartir el historial." },
    pt: { title: "Central de Ajuda | Como usar o MaintlyQR", description: "Como cadastrar uma máquina, imprimir e colar o QR code, registrar serviços, criar lembretes e compartilhar o histórico." },
  },
  "/business": {
    en: { title: "Maintenance history for fleets and companies | MaintlyQR", description: "All your machines in one dashboard, upcoming services and a report for each one. Tell us what system you use." },
    es: { title: "Historial de mantenimiento para flotas y empresas | MaintlyQR", description: "Todas tus máquinas en un panel, los próximos services y un reporte de cada una. Contanos qué sistema usás." },
    pt: { title: "Histórico de manutenção para frotas e empresas | MaintlyQR", description: "Todas as suas máquinas em um painel, as próximas manutenções e um relatório de cada uma. Conte qual sistema você usa." },
  },
  "/about": {
    en: { title: "About MaintlyQR | Every machine deserves a memory", description: "Maintenance history gets lost in notebooks and chats. MaintlyQR keeps it attached to the machine itself, with a QR code." },
    es: { title: "Qué es MaintlyQR | Cada equipo merece una memoria", description: "El historial de mantenimiento se pierde en cuadernos y chats. MaintlyQR lo deja pegado a la propia máquina, con un código QR." },
    pt: { title: "O que é o MaintlyQR | Cada equipamento merece uma memória", description: "O histórico de manutenção se perde em cadernos e chats. O MaintlyQR o mantém junto da própria máquina, com um QR code." },
  },
  "/resources": {
    en: { title: "Resources and support | MaintlyQR", description: "Support, guides and legal information for MaintlyQR." },
    es: { title: "Recursos y soporte | MaintlyQR", description: "Soporte, guías e información legal de MaintlyQR." },
    pt: { title: "Recursos e suporte | MaintlyQR", description: "Suporte, guias e informações legais do MaintlyQR." },
  },
};

export function localeUrl(path: string, locale: string): string {
  const prefix = locale === routing.defaultLocale ? "" : `/${locale}`;
  return `${SITE_URL}${prefix}${path === "/" ? "" : path}`;
}

export function languageUrls(path: string): Record<string, string> {
  return {
    ...Object.fromEntries(routing.locales.map((l) => [l, localeUrl(path, l)])),
    "x-default": localeUrl(path, routing.defaultLocale),
  };
}

const OG_IMAGE = { url: "/images/og-image.jpg", width: 1200, height: 675 };

export function pageMetadata(path: string, locale: string): Metadata {
  return buildMetadata(path, locale, SEO_PAGES[path][locale as AppLocale] ?? SEO_PAGES[path].en);
}

export function buildMetadata(path: string, locale: string, { title, description }: Text): Metadata {
  const url = localeUrl(path, locale);
  return {
    title,
    description,
    alternates: { canonical: url, languages: languageUrls(path) },
    openGraph: { title, description, url, locale, type: "website", siteName: "MaintlyQR", images: [OG_IMAGE] },
    twitter: { card: "summary_large_image", title, description, images: [OG_IMAGE.url] },
  };
}
