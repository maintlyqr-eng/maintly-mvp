import type { MetadataRoute } from "next";
import { DEMO_PATH, SITE_URL } from "@/lib/seo";

// Buscadores y asistentes: bienvenidos en las páginas públicas. Las fichas de
// los equipos llevan "noindex" (ver asset/[code]/layout.tsx) en vez de estar
// bloqueadas acá: si se bloquean, el buscador no llega a leer el "noindex".
const PRIVATE = ["", "/es", "/pt"].flatMap((p) => [`${p}/dashboard`, `${p}/admin`]).concat("/api/");
const MACHINES = ["", "/es", "/pt"].flatMap((p) => [`${p}/asset/`, `${p}/maintler/`]);
const DEMO = ["", "/es", "/pt"].map((p) => `${p}${DEMO_PATH}`);

// Robots que juntan páginas para entrenar modelos: pueden leer qué es
// MaintlyQR, pero no las máquinas ni los perfiles de los clientes.
const TRAINING_BOTS = ["GPTBot", "ClaudeBot", "CCBot", "Google-Extended", "Applebot-Extended", "meta-externalagent", "Bytespider", "Amazonbot"];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: PRIVATE },
      { userAgent: TRAINING_BOTS, allow: ["/", ...DEMO], disallow: [...PRIVATE, ...MACHINES] },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
