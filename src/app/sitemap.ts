import type { MetadataRoute } from "next";
import { getPathname } from "@/i18n/navigation";
import { routing, staticPathnames, type Locale, type StaticPathname } from "@/i18n/routing";
import { siteUrl } from "@/lib/content";
import { hasLocaleContent } from "@/lib/journal-live";
import { getPublishedJournalPosts } from "@/lib/journal-public";

function absolute(path: string) {
  if (path === "/") return siteUrl();
  return `${siteUrl()}${path}`;
}

function languages(hrefForLocale: (locale: Locale) => StaticPathname | { pathname: "/journal/[slug]"; params: { slug: string } }) {
  const map: Record<string, string> = {};
  for (const locale of routing.locales) {
    const path = getPathname({ locale, href: hrefForLocale(locale) });
    map[locale === "pt" ? "pt-PT" : locale] = absolute(path);
  }
  map["x-default"] = map.en;
  return map;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = staticPathnames
    .filter((pathname) => pathname !== "/thank-you" && pathname !== "/profile")
    .map((pathname) => ({
      url: absolute(getPathname({ locale: "en", href: pathname })),
      alternates: { languages: languages(() => pathname) },
    }));

  const journalPosts = await getPublishedJournalPosts();
  const journal = journalPosts
    .filter((post) => hasLocaleContent(post, "en"))
    .map((post) => {
      const alternates: Record<string, string> = {};
      for (const locale of routing.locales) {
        if (!hasLocaleContent(post, locale)) continue;
        const key = locale === "pt" ? "pt-PT" : locale;
        alternates[key] = absolute(
          getPathname({ locale, href: { pathname: "/journal/[slug]", params: { slug: post.slugs[locale] } } }),
        );
      }
      alternates["x-default"] = alternates.en;
      return {
        url: absolute(getPathname({ locale: "en", href: { pathname: "/journal/[slug]", params: { slug: post.slugs.en } } })),
        lastModified: post.updatedAt,
        alternates: { languages: alternates },
      };
    });

  return [...pages, ...journal];
}
