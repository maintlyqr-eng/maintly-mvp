"use client";

import MarketingLayout from "@/components/MarketingLayout";
import BusinessForm from "@/components/BusinessForm";
import { useTranslations } from "next-intl";
import { LayoutDashboard, CalendarClock, FileText } from "lucide-react";

// "Para empresas" (30/12/2026, antes "API"). La página vieja contaba una
// conexión con otros sistemas como si existiera. Ahora dice qué hay hoy y
// pregunta qué necesitan conectar: la API se hace cuando alguien la pida.
export default function BusinessPage() {
  const t = useTranslations("BusinessPage");

  const TODAY = [
    { icon: LayoutDashboard, title: t("today1Title"), sub: t("today1Sub") },
    { icon: CalendarClock, title: t("today2Title"), sub: t("today2Sub") },
    { icon: FileText, title: t("today3Title"), sub: t("today3Sub") },
  ];

  return (
    <MarketingLayout eyebrow={t("eyebrow")} title={t("title")} subtitle={t("subtitle")}>
      <h2 className="text-xl md:text-2xl font-black text-zinc-900 mb-5">{t("todayTitle")}</h2>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {TODAY.map(({ icon: Icon, title, sub }) => (
          <div key={title} className="flex flex-col items-start gap-3 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
            <div className="shrink-0 w-11 h-11 rounded-full bg-red-50 border border-red-200 flex items-center justify-center text-red-600">
              <Icon size={20} />
            </div>
            <div>
              <h3 className="font-black text-zinc-900 text-[15px] mb-1">{title}</h3>
              <p className="text-zinc-500 text-[13px] leading-snug">{sub}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-14 grid md:grid-cols-2 gap-8 md:gap-14 items-start">
        <div>
          <h2 className="text-xl md:text-2xl font-black text-zinc-900 mb-3">{t("connectTitle")}</h2>
          <p className="text-zinc-600 text-[15px] leading-relaxed">{t("connectText")}</p>
        </div>
        <BusinessForm />
      </div>
    </MarketingLayout>
  );
}
