import MarketingLayout from "@/components/MarketingLayout";
import { INDUSTRY_ICONS } from "@/components/industryIcons";
import { Link } from "@/i18n/navigation";
import { INDUSTRIES } from "@/lib/industries";
import { ArrowRight } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";

export default async function IndustriesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("IndustriesPage");

  return (
    <MarketingLayout
      eyebrow={t("eyebrow")}
      title={t("title")}
      subtitle={t("subtitle")}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {INDUSTRIES.map(({ slug, n }) => {
          const Icon = INDUSTRY_ICONS[slug];
          return (
            <Link
              key={slug}
              href={`/industries/${slug}`}
              className="group flex items-start gap-4 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm hover:shadow-md hover:border-red-200 transition-all"
            >
              <div className="shrink-0 w-11 h-11 rounded-full bg-red-50 border border-red-200 flex items-center justify-center text-red-600">
                <Icon size={20} />
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="font-black text-zinc-900 text-[15px] mb-1">{t(`industry${n}Title`)}</h2>
                <p className="text-zinc-500 text-[13px] leading-snug">{t(`industry${n}Sub`)}</p>
              </div>
              <ArrowRight size={16} aria-hidden="true" className="shrink-0 mt-1 text-zinc-300 group-hover:text-red-600 transition-colors" />
            </Link>
          );
        })}
      </div>

      <div className="mt-12 text-center">
        <Link
          href="/register"
          className="inline-flex items-center gap-2 bg-red-600 hover:bg-red-500 text-white font-black tracking-wide rounded-xl transition-all shadow-md shadow-red-900/20 uppercase px-6 py-3 text-[13px]"
        >
          {t("getStartedFree")}
        </Link>
      </div>
    </MarketingLayout>
  );
}
