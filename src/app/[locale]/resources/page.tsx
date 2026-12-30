"use client";

import MarketingLayout from "@/components/MarketingLayout";
import ContactButton from "@/components/ContactButton";
import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { FileText, LifeBuoy, BookOpen, type LucideIcon } from "lucide-react";

const CARD = "w-full h-full flex items-start gap-4 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm hover:shadow-md hover:border-red-200 transition-all text-left";

function CardBody({ icon: Icon, title, sub }: { icon: LucideIcon; title: string; sub: string }) {
  return (
    <>
      <span className="shrink-0 w-11 h-11 rounded-full bg-red-50 border border-red-200 flex items-center justify-center text-red-600">
        <Icon size={20} aria-hidden="true" />
      </span>
      <span>
        <span className="block font-black text-zinc-900 text-[15px] mb-1">{title}</span>
        <span className="block text-zinc-500 text-[13px] leading-snug">{sub}</span>
      </span>
    </>
  );
}

export default function ResourcesPage() {
  const t = useTranslations("ResourcesPage");
  return (
    <MarketingLayout eyebrow={t("eyebrow")} title={t("title")} subtitle={t("subtitle")}>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link href="/help" className={CARD}><CardBody icon={BookOpen} title={t("helpCenterTitle")} sub={t("helpCenterSub")} /></Link>
        <ContactButton className={CARD}><CardBody icon={LifeBuoy} title={t("supportTitle")} sub={t("supportSub")} /></ContactButton>
        <Link href="/legal" className={CARD}><CardBody icon={FileText} title={t("legalHubTitle")} sub={t("legalHubSub")} /></Link>
      </div>
    </MarketingLayout>
  );
}
