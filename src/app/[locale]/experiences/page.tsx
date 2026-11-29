import { setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { GalleryGrid } from "@/components/gallery";
import { StayBanners } from "@/components/stay-banners";
import { VideoGrid } from "@/components/video-grid";
import { getCopy } from "@/content";
import type { Locale } from "@/i18n/routing";
import { formatEuro, type GalleryImage } from "@/lib/content";
import { getJournalPostsForService } from "@/lib/journal-public";
import { getFilms, getGalleryLayout, getImagesForPage } from "@/lib/live-public";
import { getCatalog } from "@/lib/offers";
import { openingPrice } from "@/lib/pricing";
import { pageMetadata } from "@/lib/seo";

/** The tent DJ and the flower-crown portrait trade places. Every other photo stays in sequence. */
function swapExperiencePhotos(images: GalleryImage[]) {
  const next = images.slice();
  const tentDj = next.findIndex((image) => image.id === "experience-11");
  const flowerCrown = next.findIndex((image) => image.id === "experience-19");
  if (tentDj < 0 || flowerCrown < 0) return next;
  const tent = next[tentDj];
  next[tentDj] = next[flowerCrown];
  next[flowerCrown] = tent;
  return next;
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const copy = getCopy(locale);
  return pageMetadata({
    locale,
    title: copy.meta.experiences.title,
    description: copy.meta.experiences.description,
    keywords: copy.meta.experiences.keywords,
    hrefForLocale: () => "/experiences",
  });
}

export default async function ExperiencesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const loc = (locale === "es" || locale === "pt" ? locale : "en") as Locale;
  const copy = getCopy(locale);
  const [catalog, images, films, galleryLayout] = await Promise.all([
    getCatalog(),
    getImagesForPage("experiences"),
    getFilms("experiences"),
    getGalleryLayout("experiences"),
  ]);
  const relatedGuide = (await getJournalPostsForService(loc, "experiences"))[0];
  const retreatFrom = openingPrice(catalog, "retreats") ?? 400;
  const artistFrom = openingPrice(catalog, "festivals") ?? 190;
  const doors: {
    href: "/retreats-gatherings" | "/festivals-artists";
    title: string;
    body: string;
    price: string;
  }[] = [
    {
      href: "/retreats-gatherings",
      title: copy.experiences.retreatsTitle,
      body: copy.experiences.retreatsBody,
      price: copy.experiences.retreatsPrice.replace("{price}", formatEuro(locale, retreatFrom)),
    },
    {
      href: "/festivals-artists",
      title: copy.experiences.festivalsTitle,
      body: copy.experiences.festivalsBody,
      price: copy.experiences.festivalsPrice.replace("{price}", formatEuro(locale, artistFrom)),
    },
  ];

  return (
    <article>
      <header className="mx-auto max-w-6xl px-4 py-16 md:px-6 md:py-24">
        <p className="text-xs tracking-[0.22em] text-terracotta-ink uppercase">{copy.nav.experiences}</p>
        <h1 className="mt-3 max-w-4xl font-serif text-5xl leading-[1.05] md:text-7xl">{copy.experiences.title}</h1>
        <p className="mt-5 max-w-2xl text-lg text-ink/80">{copy.experiences.dek}</p>
        {relatedGuide ? (
          <p className="mt-4 text-sm">
            <Link
              href={{ pathname: "/journal/[slug]", params: { slug: relatedGuide.slugs[loc] } }}
              className="text-terracotta-ink underline underline-offset-4"
            >
              {loc === "en" ? "Related guide" : loc === "es" ? "Guía relacionada" : "Guia relacionado"}: {relatedGuide.title[loc]}
            </Link>
          </p>
        ) : null}
        <StayBanners locale={loc} tone="page" />
      </header>
      <section className="mx-auto max-w-6xl px-4 pb-16 md:px-6">
        <div className="grid gap-4 md:grid-cols-2">
          {doors.map((door) => (
            <Link key={door.href} href={door.href} className="fx-action-card group rounded-3xl bg-night p-8 text-sand hover:bg-ink">
              <h2 className="font-serif text-4xl">{door.title}</h2>
              <p className="mt-3 text-sand/80">{door.body}</p>
              <p className="mt-4 text-ember">{door.price}</p>
              <p className="fx-cta-link mt-6 text-sm underline underline-offset-4">{copy.common.explore}</p>
            </Link>
          ))}
        </div>
      </section>
      <section className="bg-moss text-sand">
        <div className="mx-auto max-w-3xl px-4 py-16 md:px-6">
          <h2 className="font-serif text-4xl">{copy.experiences.consentTitle}</h2>
          <p className="mt-4 text-lg">{copy.experiences.consent}</p>
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-4 py-16 md:px-6">
        <GalleryGrid
          images={swapExperiencePhotos(images)}
          locale={loc}
          foldMobile
          layout={galleryLayout}
          labels={{
            open: copy.a11y.openPhoto,
            close: copy.a11y.close,
            previous: copy.a11y.previous,
            next: copy.a11y.next,
            placeholder: copy.a11y.photoPlaceholder,
          }}
        />
        <div className="mt-16">
          <VideoGrid films={films} locale={loc} variant="plain" foldMobile tone="light" />
        </div>
      </section>
    </article>
  );
}
