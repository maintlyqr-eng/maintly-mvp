import type { Metadata } from "next";
import HomeClient from "@/components/HomeClient";
import { SEO_PAGES, SITE_URL, localeUrl, pageMetadata } from "@/lib/seo";
import type { AppLocale } from "@/i18n/routing";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return pageMetadata("/", (await params).locale);
}

export default async function HomePage({ params }: Props) {
  const { locale } = await params;
  // Ficha para buscadores: qué es, quién lo hace y que es gratis.
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Organization", "@id": `${SITE_URL}/#org`, name: "MaintlyQR", url: SITE_URL, logo: `${SITE_URL}/icons/icon-512.png` },
      {
        "@type": "WebApplication",
        name: "MaintlyQR",
        url: localeUrl("/", locale),
        inLanguage: locale,
        description: (SEO_PAGES["/"][locale as AppLocale] ?? SEO_PAGES["/"].en).description,
        applicationCategory: "BusinessApplication",
        operatingSystem: "Any",
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        publisher: { "@id": `${SITE_URL}/#org` },
      },
    ],
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />
      <HomeClient />
    </>
  );
}
