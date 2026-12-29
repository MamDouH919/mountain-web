import type { MetadataRoute } from "next";

import { serviceIds } from "@/content/services";
import { projects } from "@/content/work";
import { routing } from "@/i18n/routing";
import { languageAlternates, siteUrl } from "@/lib/metadata";

const paths = [
  "",
  "/services",
  ...serviceIds.map((id) => `/services/${id}`),
  "/work",
  ...projects.filter((p) => p.caseStudy).map((p) => `/work/${p.id}`),
  "/about",
  "/contact",
];

const absolute = (path: string) => new URL(path, siteUrl).href;

export default function sitemap(): MetadataRoute.Sitemap {
  return paths.flatMap((path) => {
    const languages = Object.fromEntries(
      Object.entries(languageAlternates(path)).map(([lang, href]) => [lang, absolute(href)]),
    );
    return routing.locales.map((locale) => ({
      url: absolute(`/${locale}${path}`),
      alternates: { languages },
    }));
  });
}
