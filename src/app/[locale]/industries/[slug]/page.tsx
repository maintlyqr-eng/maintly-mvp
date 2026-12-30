import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ArrowLeft, Check, QrCode } from "lucide-react";
import MarketingLayout from "@/components/MarketingLayout";
import { INDUSTRY_ICONS } from "@/components/industryIcons";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { formatDateDMY } from "@/lib/date";
import { INDUSTRIES, INDUSTRY_SLUGS, INDUSTRY_UI } from "@/lib/industries";
import { DEMO_PATH, buildMetadata, localeUrl } from "@/lib/seo";

type Props = { params: Promise<{ locale: string; slug: string }> };

export const dynamicParams = false;
export function generateStaticParams() {
  return INDUSTRY_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const text = INDUSTRIES.find((i) => i.slug === slug)?.text[locale as AppLocale];
  return text ? buildMetadata(`/industries/${slug}`, locale, text) : {};
}

export default async function IndustryPage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const industry = INDUSTRIES.find((i) => i.slug === slug);
  if (!industry) notFound();

  const text = industry.text[locale as AppLocale];
  const ui = INDUSTRY_UI[locale as AppLocale];
  const t = await getTranslations("IndustriesPage");
  const tTypes = await getTranslations("ServiceTypes");
  const Icon = INDUSTRY_ICONS[slug];
  const number = new Intl.NumberFormat(locale === "es" ? "es-AR" : locale === "pt" ? "pt-BR" : "en-AU");
  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: t("eyebrow"), item: localeUrl("/industries", locale) },
      { "@type": "ListItem", position: 2, name: t(`industry${industry.n}Title`), item: localeUrl(`/industries/${slug}`, locale) },
    ],
  };

  return (
    <MarketingLayout eyebrow={t(`industry${industry.n}Title`)} title={text.h1} subtitle={text.intro}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} />
      <Link href="/industries" className="inline-flex items-center gap-1.5 text-[13px] font-medium text-zinc-500 hover:text-red-600 transition-colors mb-8">
        <ArrowLeft size={14} aria-hidden="true" /> {ui.back}
      </Link>

      <div className="grid lg:grid-cols-2 gap-10 lg:gap-14 items-start">
        <section>
          <h2 className="text-xl md:text-2xl font-black text-zinc-900 mb-5">{ui.logTitle}</h2>
          <ul className="space-y-4">
            {text.log.map(([name, detail]) => (
              <li key={name} className="flex gap-3">
                <span className="shrink-0 mt-0.5 w-5 h-5 rounded-full bg-red-50 text-red-600 flex items-center justify-center"><Check size={12} strokeWidth={3} aria-hidden="true" /></span>
                <div>
                  <h3 className="font-bold text-zinc-900 text-[15px]">{name}</h3>
                  <p className="text-zinc-600 text-[14px] leading-relaxed">{detail}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className="text-xl md:text-2xl font-black text-zinc-900 mb-5">{ui.example}</h2>
          <div className="rounded-2xl border border-zinc-200 overflow-hidden shadow-sm">
            <div className="bg-zinc-950 text-white p-5 flex items-center gap-4">
              <span className="shrink-0 w-11 h-11 rounded-xl bg-red-600 flex items-center justify-center"><Icon size={20} aria-hidden="true" /></span>
              <p className="flex-1 font-black text-[17px] leading-tight">{text.machine}</p>
              <span className="shrink-0 rounded-full bg-white/10 px-3 py-1 text-[11px] font-bold">{ui.exampleNote}</span>
            </div>
            <ol className="divide-y divide-zinc-100 bg-white">
              {industry.rows.map(([date, reading, type], i) => (
                <li key={date} className="p-5">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mb-1.5">
                    <span className="rounded-full bg-red-50 text-red-700 px-2.5 py-0.5 text-[12px] font-bold">{tTypes(type)}</span>
                    <span className="text-[13px] text-zinc-500">{formatDateDMY(date)}</span>
                    {reading !== null && <span className="text-[13px] text-zinc-500">{number.format(reading)} {industry.unit}</span>}
                  </div>
                  <p className="text-[14px] text-zinc-700 leading-relaxed">{text.notes[i]}</p>
                </li>
              ))}
            </ol>
          </div>
          <Link href={DEMO_PATH} className="inline-flex items-center gap-2 mt-4 text-[14px] font-bold text-red-600 hover:text-red-500">
            <QrCode size={16} aria-hidden="true" /> {ui.demoButton}
          </Link>
        </section>
      </div>

      <section className="mt-16">
        <h2 className="text-xl md:text-2xl font-black text-zinc-900 mb-5">{ui.howTitle}</h2>
        <ol className="grid md:grid-cols-3 gap-4">
          {[ui.how1, ui.how2, ui.how3].map((step, i) => (
            <li key={step} className="rounded-2xl border border-zinc-200 p-5 flex gap-4">
              <span className="shrink-0 w-8 h-8 rounded-full bg-zinc-950 text-white text-[14px] font-black flex items-center justify-center">{i + 1}</span>
              <p className="text-[14px] text-zinc-700 leading-relaxed">{step}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-16 max-w-3xl">
        <h2 className="text-xl md:text-2xl font-black text-zinc-900 mb-5">{ui.faqTitle}</h2>
        <dl className="space-y-5">
          {text.faq.map(([q, a]) => (
            <div key={q}>
              <dt className="font-bold text-zinc-900 text-[15px] mb-1">{q}</dt>
              <dd className="text-zinc-600 text-[14px] leading-relaxed">{a}</dd>
            </div>
          ))}
        </dl>
        {text.notice && <p className="mt-6 rounded-xl border border-amber-200 bg-amber-50 text-amber-900 text-[13px] leading-relaxed p-4">{text.notice}</p>}
      </section>

      <div className="mt-16 rounded-2xl bg-zinc-950 text-white p-8 md:p-10 flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
        <p className="text-xl md:text-2xl font-black leading-tight max-w-xl">{ui.ctaTitle}</p>
        <Link href="/register" className="shrink-0 bg-red-600 hover:bg-red-500 text-white font-black rounded-xl transition-all px-7 py-3.5 text-[15px]">{ui.ctaButton}</Link>
      </div>

      <nav className="mt-14" aria-label={ui.othersTitle}>
        <h2 className="text-[15px] font-black text-zinc-900 mb-3">{ui.othersTitle}</h2>
        <div className="flex flex-wrap gap-2">
          {INDUSTRIES.filter((i) => i.slug !== slug).map((i) => (
            <Link key={i.slug} href={`/industries/${i.slug}`} className="rounded-full border border-zinc-200 px-4 py-2 text-[13px] font-medium text-zinc-600 hover:border-red-300 hover:text-red-600 transition-colors">
              {t(`industry${i.n}Title`)}
            </Link>
          ))}
        </div>
      </nav>
    </MarketingLayout>
  );
}
