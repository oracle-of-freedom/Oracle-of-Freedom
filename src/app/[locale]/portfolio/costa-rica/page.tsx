import Image from "next/image";
import { setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { JsonLd } from "@/components/json-ld";
import { Button } from "@/components/ui/button";
import { getCopy } from "@/content";
import { getCostaRicaCopy, locationPhotoIds } from "@/content/locations";
import type { Locale } from "@/i18n/routing";
import { getPathname } from "@/i18n/navigation";
import { imageById, type GalleryImage } from "@/lib/content";
import { getGallery } from "@/lib/live-public";
import { formatPhotoCreditLine, resolvePhotoAlt } from "@/lib/photo-credit";
import { absoluteUrl, pageMetadata } from "@/lib/seo";

async function costaRicaImages(): Promise<GalleryImage[]> {
  const all = await getGallery();
  const tagged = all.filter(
    (image) =>
      !image.placeholder &&
      (image.caption?.en?.toLowerCase().includes("costa rica") || image.locations?.includes("costa-rica")),
  );
  const fallback = locationPhotoIds.costaRica
    .map((id) => all.find((image) => image.id === id) ?? (() => {
      try {
        return imageById(id);
      } catch {
        return null;
      }
    })())
    .filter(Boolean) as GalleryImage[];
  const byId = new Map<string, GalleryImage>();
  for (const image of [...tagged, ...fallback]) {
    byId.set(image.id, image);
  }
  return [...byId.values()];
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const copy = getCopy(locale);
  return pageMetadata({
    locale,
    title: copy.meta.costaRica.title,
    description: copy.meta.costaRica.description,
    keywords: copy.meta.costaRica.keywords,
    hrefForLocale: () => "/portfolio/costa-rica",
  });
}

export default async function CostaRicaPortfolioPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const loc = (locale === "es" || locale === "pt" ? locale : "en") as Locale;
  const copy = getCostaRicaCopy(loc);
  const images = await costaRicaImages();
  const pageUrl = absoluteUrl(getPathname({ locale: loc, href: "/portfolio/costa-rica" }));

  return (
    <article className="mx-auto max-w-6xl px-4 py-16 md:px-6 md:py-24">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: copy.title,
          description: copy.dek,
          url: pageUrl,
          about: "Costa Rica",
          hasPart: images.map((image) => {
            const creditLine = formatPhotoCreditLine(image.credit, loc);
            const legacyCaption = image.caption?.[loc];
            return {
              "@type": "ImageObject",
              contentUrl: absoluteUrl(image.src),
              name: resolvePhotoAlt(image.alt[loc], image.credit, loc),
              ...(creditLine || legacyCaption ? { caption: creditLine || legacyCaption } : {}),
              ...(image.credit?.location
                ? { contentLocation: { "@type": "Place", name: image.credit.location } }
                : {}),
            };
          }),
        }}
      />
      <p className="text-xs tracking-[0.22em] text-terracotta-ink uppercase">{copy.eyebrow}</p>
      <h1 className="mt-3 max-w-4xl font-serif text-4xl leading-[1.05] md:text-6xl">{copy.title}</h1>
      <p className="mt-5 max-w-2xl text-lg text-ink/80">{copy.dek}</p>
      <div className="mt-8 max-w-3xl space-y-4 text-ink/85">
        {copy.body.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>

      {images.length > 0 ? (
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {images.map((image) => {
            const creditLine = formatPhotoCreditLine(image.credit, loc);
            const caption = creditLine || image.caption?.[loc];
            return (
              <figure key={image.id} className="overflow-hidden rounded-3xl">
                <Image
                  src={image.src}
                  alt={resolvePhotoAlt(image.alt[loc], image.credit, loc)}
                  width={image.width}
                  height={image.height}
                  placeholder="blur"
                  blurDataURL={image.blur}
                  className="h-auto w-full object-cover"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                />
                {caption ? <figcaption className="mt-2 text-xs leading-snug text-ink/55 sm:text-sm">{caption}</figcaption> : null}
              </figure>
            );
          })}
        </div>
      ) : null}

      {copy.elopementsLabel ? (
        <p className="mt-8">
          <Link href="/costa-rica-elopements" className="text-terracotta-ink underline underline-offset-4">
            {copy.elopementsLabel}
          </Link>
        </p>
      ) : null}

      <div className="mt-10 flex flex-wrap gap-4">
        <Button asChild>
          <Link href="/inquire">{copy.inquireLabel}</Link>
        </Button>
        <Button asChild variant="ghost">
          <Link href="/portfolio">{copy.backToPortfolio}</Link>
        </Button>
      </div>
    </article>
  );
}
