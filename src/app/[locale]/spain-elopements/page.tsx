import { setRequestLocale } from "next-intl/server";
import { LocationPageView } from "@/components/location-page";
import { getCopy } from "@/content";
import { getLocationCopy, locationPhotoIds } from "@/content/locations";
import type { Locale } from "@/i18n/routing";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const copy = getCopy(locale);
  return pageMetadata({
    locale,
    title: copy.meta.spainElopements.title,
    description: copy.meta.spainElopements.description,
    keywords: copy.meta.spainElopements.keywords,
    hrefForLocale: () => "/spain-elopements",
  });
}

export default async function SpainElopementsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const loc = (locale === "es" || locale === "pt" ? locale : "en") as Locale;
  return (
    <LocationPageView
      locale={loc}
      copy={getLocationCopy("spain", loc)}
      photoIds={locationPhotoIds.spain}
      serviceName={getCopy(locale).meta.spainElopements.title}
    />
  );
}
