import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { ChevronDown } from "lucide-react";
import MarketingLayout from "@/components/MarketingLayout";
import ContactButton from "@/components/ContactButton";
import type { AppLocale } from "@/i18n/routing";
import { HELP } from "@/lib/help";
import { pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return pageMetadata("/help", (await params).locale);
}

export default async function HelpPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const help = HELP[locale as AppLocale];

  return (
    <MarketingLayout eyebrow={help.eyebrow} title={help.title} subtitle={help.subtitle}>
      <div className="max-w-3xl mx-auto space-y-12">
        {help.groups.map((group) => (
          <section key={group.title}>
            <h2 className="text-xl md:text-2xl font-black text-zinc-900 mb-4">{group.title}</h2>
            <div className="border-y border-zinc-200 divide-y divide-zinc-200">
              {group.items.map(({ id, q, a }) => (
                <details key={id} id={id} className="group">
                  <summary className="flex items-center justify-between gap-4 py-4 cursor-pointer list-none [&::-webkit-details-marker]:hidden text-[16px] font-bold text-zinc-900 hover:text-red-600 transition-colors">
                    {q}
                    <ChevronDown size={18} aria-hidden="true" className="shrink-0 text-zinc-400 transition-transform group-open:rotate-180" />
                  </summary>
                  <div className="pb-5 pr-8 space-y-3">
                    {a.map((p) => <p key={p} className="text-[15px] text-zinc-600 leading-relaxed">{p}</p>)}
                  </div>
                </details>
              ))}
            </div>
          </section>
        ))}

        <div className="rounded-2xl bg-zinc-950 text-white p-8 flex flex-col sm:flex-row items-center justify-between gap-5 text-center sm:text-left">
          <div>
            <p className="text-xl font-black mb-1">{help.contactTitle}</p>
            <p className="text-[14px] text-zinc-400">{help.contactText}</p>
          </div>
          <ContactButton className="shrink-0 bg-red-600 hover:bg-red-500 text-white font-black rounded-xl transition-all px-7 py-3.5 text-[15px]">{help.contactButton}</ContactButton>
        </div>
      </div>
    </MarketingLayout>
  );
}
