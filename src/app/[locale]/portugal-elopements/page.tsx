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
    title: copy.meta.portugalElopements.title,
    description: copy.meta.portugalElopements.description,
    keywords: copy.meta.portugalElopements.keywords,
    hrefForLocale: () => "/portugal-elopements",
  });
}

export default async function PortugalElopementsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const loc = (locale === "es" || locale === "pt" ? locale : "en") as Locale;
  return (
    <LocationPageView
      locale={loc}
      copy={getLocationCopy("portugal", loc)}
      photoIds={locationPhotoIds.portugal}
      serviceName={getCopy(locale).meta.portugalElopements.title}
    />
  );
}
