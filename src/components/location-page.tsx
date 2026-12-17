import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { JsonLd } from "@/components/json-ld";
import { Button } from "@/components/ui/button";
import type { LocationPageCopy } from "@/content/locations";
import { imageById, type GalleryImage } from "@/lib/content";
import { getGallery } from "@/lib/live-public";
import { professionalServiceRef } from "@/lib/business-schema";
import { formatPhotoCreditLine, resolvePhotoAlt } from "@/lib/photo-credit";
import type { Locale } from "@/i18n/routing";

export async function LocationPageView({
  locale,
  copy,
  photoIds,
  serviceName,
}: {
  locale: Locale;
  copy: LocationPageCopy;
  photoIds: readonly string[];
  serviceName: string;
}) {
  // Use the live gallery so captions saved in Studio show here too.
  const live = await getGallery();
  const photos = photoIds
    .map((id): GalleryImage | null => {
      const fromStudio = live.find((image) => image.id === id);
      if (fromStudio) return fromStudio;
      try {
        return imageById(id);
      } catch {
        return null;
      }
    })
    .filter(Boolean);

  return (
    <article className="mx-auto max-w-6xl px-4 py-16 md:px-6 md:py-24">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Service",
          name: serviceName,
          provider: professionalServiceRef(),
          description: copy.dek,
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

      {copy.areas && copy.areasTitle ? (
        <section className="mt-12 max-w-3xl">
          <h2 className="font-serif text-3xl md:text-4xl">{copy.areasTitle}</h2>
          <ul className="mt-6 space-y-5">
            {copy.areas.map((area) => (
              <li key={area.name}>
                <h3 className="font-medium">{area.name}</h3>
                <p className="mt-1 text-ink/85">{area.text}</p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {photos.length > 0 ? (
        <section className="mt-14">
          <p className="text-sm text-ink/60">{copy.photoNote}</p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {photos.map((image) => {
              if (!image) return null;
              const creditLine = formatPhotoCreditLine(image.credit, locale);
              const caption = creditLine || image.caption?.[locale];
              return (
                <figure key={image.id} className="overflow-hidden rounded-3xl">
                  <Image
                    src={image.src}
                    alt={copy.photoAlts?.[image.id] || resolvePhotoAlt(image.alt[locale], image.credit, locale)}
                    width={image.width}
                    height={image.height}
                    placeholder="blur"
                    blurDataURL={image.blur}
                    className="h-auto w-full object-cover"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  />
                  {caption ? (
                    <figcaption className="mt-2 text-xs leading-snug text-ink/55 sm:text-sm">{caption}</figcaption>
                  ) : null}
                </figure>
              );
            })}
          </div>
        </section>
      ) : null}

      <section className="mt-16">
        <h2 className="font-serif text-3xl md:text-4xl">{copy.servicesTitle}</h2>
        <ul className="mt-4 space-y-3">
          {copy.services.map((item) => (
            <li key={item.label}>
              <Link href={item.href} className="text-terracotta-ink underline underline-offset-4">
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {copy.journal.length > 0 ? (
        <section className="mt-12">
          <h2 className="font-serif text-3xl md:text-4xl">{copy.journalTitle}</h2>
          <ul className="mt-4 space-y-3">
            {copy.journal.map((item) => (
              <li key={item.label}>
                <Link href={item.href} className="text-terracotta-ink underline underline-offset-4">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <div className="mt-12">
        <Button asChild>
          <Link href={copy.ctaQuery ? { pathname: "/inquire", query: copy.ctaQuery } : copy.ctaHref}>
            {copy.ctaLabel}
          </Link>
        </Button>
      </div>
    </article>
  );
}
