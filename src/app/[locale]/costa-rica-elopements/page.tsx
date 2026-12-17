import { setRequestLocale } from "next-intl/server";
import { LocationPageView } from "@/components/location-page";
import { getCopy } from "@/content";
import { getLocationCopy, locationPhotoIds } from "@/content/locations";
import type { Locale } from "@/i18n/routing";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const copy = getCopy(locale === "es" ? "es" : "en");
  return pageMetadata({
    locale,
    title: copy.meta.costaRicaElopements.title,
    description: copy.meta.costaRicaElopements.description,
    keywords: copy.meta.costaRicaElopements.keywords,
    hrefForLocale: () => "/costa-rica-elopements",
  });
}

export default async function CostaRicaElopementsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const loc = (locale === "es" || locale === "pt" ? locale : "en") as Locale;
  return (
    <LocationPageView
      locale={loc}
      copy={getLocationCopy("costaRicaElopements", loc)}
      photoIds={locationPhotoIds.costaRicaElopements}
      serviceName={getCopy(locale === "es" ? "es" : "en").meta.costaRicaElopements.title}
    />
  );
}
