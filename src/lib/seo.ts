import type { Metadata } from "next";
import { applyTokens } from "@/lib/delivery";
import { getPathname } from "@/i18n/navigation";
import { routing, type Locale, type StaticPathname } from "@/i18n/routing";
import { ogLocale, siteUrl } from "@/lib/content";
import { liveTokenMap } from "@/components/token-text";

type Href =
  | StaticPathname
  | {
      pathname: "/journal/[slug]";
      params: { slug: string };
    };

function localizedPath(locale: Locale, href: Href) {
  return getPathname({ locale, href });
}

export function absoluteUrl(pathname: string) {
  if (pathname === "/") return siteUrl();
  return `${siteUrl()}${pathname}`;
}

export function languageAlternates(
  hrefForLocale: (locale: Locale) => Href,
  locales: readonly Locale[] = routing.locales,
) {
  const languages: Record<string, string> = {};
  for (const locale of locales) {
    const href = hrefForLocale(locale);
    const path = localizedPath(locale, href);
    const key = locale === "pt" ? "pt-PT" : locale;
    languages[key] = absoluteUrl(path);
  }
  if (languages.en) languages["x-default"] = languages.en;
  return languages;
}

export async function pageMetadata({
  locale,
  title,
  description,
  keywords,
  hrefForLocale,
  locales,
  noIndex = false,
}: {
  locale: string;
  title: string;
  description: string;
  keywords?: string;
  hrefForLocale: (locale: Locale) => Href;
  /** When set, hreflang is limited to these locales. Missing translations are omitted. */
  locales?: readonly Locale[];
  noIndex?: boolean;
}): Promise<Metadata> {
  const loc = (locale === "es" || locale === "pt" ? locale : "en") as Locale;
  const tokens = await liveTokenMap(loc);
  const resolve = (value: string) => applyTokens(value, tokens).replace(/[ \t]{2,}/g, " ").trim();
  title = resolve(title);
  description = resolve(description);
  keywords = keywords ? resolve(keywords) : keywords;
  const languages = languageAlternates(hrefForLocale, locales);
  const languageKey = loc === "pt" ? "pt-PT" : loc;
  const canonical = languages[languageKey] ?? languages.en ?? Object.values(languages)[0];
  const image = `/api/og?title=${encodeURIComponent(title)}&locale=${locale}`;

  return {
    title,
    description,
    keywords: keywords
      ?.split(";")
      .map((word) => word.trim())
      .filter(Boolean),
    alternates: {
      canonical,
      languages,
    },
    robots: noIndex ? { index: false, follow: false } : { index: true, follow: true },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: "Oracle of Freedom",
      locale: ogLocale(locale),
      type: "website",
      images: [{ url: image, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}
