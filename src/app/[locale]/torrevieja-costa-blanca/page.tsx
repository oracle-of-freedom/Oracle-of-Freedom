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
    title: copy.meta.torrevieja.title,
    description: copy.meta.torrevieja.description,
    keywords: copy.meta.torrevieja.keywords,
    hrefForLocale: () => "/torrevieja-costa-blanca",
  });
}

export default async function TorreviejaPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const loc = (locale === "es" || locale === "pt" ? locale : "en") as Locale;
  return (
    <LocationPageView
      locale={loc}
      copy={getLocationCopy("torrevieja", loc)}
      photoIds={locationPhotoIds.torrevieja}
      serviceName={getCopy(locale).meta.torrevieja.title}
    />
  );
}
