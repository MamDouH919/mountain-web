import type { Metadata } from "next";
import { locale as rootLocale } from "next/root-params";
import { getTranslations } from "next-intl/server";

import { routing } from "@/i18n/routing";

/**
 * Public address of the site, for absolute links in share cards and the
 * sitemap. NEXT_PUBLIC_SITE_URL overrides it at build time; without it,
 * production builds use Vercel's production domain, then the live domain.
 */
export const siteUrl = new URL(
  process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : process.env.NODE_ENV === "production"
        ? "https://mountain.novaslash.com"
        : "http://localhost:3000"),
);

/** Every language version of a page. `path` has no locale: "" or "/work". */
export const languageAlternates = (path: string) => ({
  ...Object.fromEntries(routing.locales.map((l) => [l, `/${l}${path}`])),
  "x-default": `/${routing.defaultLocale}${path}`,
});

/**
 * Title, description, canonical link and share card for one page. Next replaces
 * `openGraph` and `twitter` whole instead of merging them, so each page needs
 * the full set.
 */
export async function pageMetadata({
  path,
  title,
  description,
  image,
}: {
  path: string;
  title: string;
  description: string;
  /** Landscape image in /public. Defaults to the brand card. */
  image?: string;
}): Promise<Metadata> {
  const locale = await rootLocale();
  const brand = await getTranslations("Brand");
  const url = `/${locale}${path}`;
  const images = image
    ? [{ url: image, alt: title }]
    : [{ url: `/og-${locale}.png`, width: 1200, height: 630, alt: title }];

  return {
    title,
    description,
    alternates: { canonical: url, languages: languageAlternates(path) },
    openGraph: {
      type: "website",
      siteName: brand("name"),
      title,
      description,
      url,
      locale: locale === "ar" ? "ar_EG" : "en_US",
      alternateLocale: locale === "ar" ? "en_US" : "ar_EG",
      images,
    },
    twitter: { card: "summary_large_image", title, description, images },
  };
}
