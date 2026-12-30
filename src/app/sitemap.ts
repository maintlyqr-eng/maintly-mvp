import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { DEMO_PATH, SEO_PAGES, languageUrls, localeUrl } from "@/lib/seo";

// Mapa del sitio: solo páginas públicas y el demo, en los tres idiomas.
export default function sitemap(): MetadataRoute.Sitemap {
  return [...Object.keys(SEO_PAGES), DEMO_PATH].flatMap((path) =>
    routing.locales.map((locale) => ({
      url: localeUrl(path, locale),
      alternates: { languages: languageUrls(path) },
    })),
  );
}
