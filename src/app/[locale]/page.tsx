import Image from "next/image";
import { preload } from "react-dom";
import { Link } from "@/i18n/navigation";
import { GalleryGrid } from "@/components/gallery";
import { VideoGrid } from "@/components/video-grid";
import { OmMark } from "@/components/om-mark";
import { StayBanners } from "@/components/stay-banners";
import { Testimonials } from "@/components/testimonials";
import { TrackedAnchor } from "@/components/tracked-anchor";
import { TrackedLink } from "@/components/tracked-link";
import { WorkedWithStrip } from "@/components/worked-with-strip";
import { Button } from "@/components/ui/button";
import { getCopy } from "@/content";
import type { Locale } from "@/i18n/routing";
import { formatEuro, imageById, settings } from "@/lib/content";
import { getPublishedJournalPosts } from "@/lib/journal-public";
import { homepageJournalPosts } from "@/lib/journal-live";
import { getFeaturedImages, getFilms, getGalleryLayout, getReviews, getWorkedWith } from "@/lib/live-public";
import { getCatalog } from "@/lib/offers";
import { openingPrice } from "@/lib/pricing";
import { pageMetadata } from "@/lib/seo";
import { shouldShowWorkedWith } from "@/lib/worked-with";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const copy = getCopy(locale);
  return pageMetadata({
    locale,
    title: copy.meta.home.title,
    description: copy.meta.home.description,
    keywords: copy.meta.home.keywords,
    hrefForLocale: () => "/",
  });
}

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const loc = (locale === "es" || locale === "pt" ? locale : "en") as Locale;
  const copy = getCopy(locale);
  const [catalog, featured, reviews, galleryLayout, workedWith, homeFilms] = await Promise.all([
    getCatalog(),
    getFeaturedImages(),
    getReviews("home"),
    getGalleryLayout("home"),
    getWorkedWith(),
    getFilms("home"),
  ]);
  const journalPosts = homepageJournalPosts(await getPublishedJournalPosts(), loc);
  const hero = imageById(settings.heroImageId);
  const mobile = imageById(settings.mobileHeroImageId);
  const about = imageById(settings.aboutImageId);
  const aboutTeaser = {
    src: "/images/portfolio/agota-standing-with-dog-hills.jpg",
    width: 1300,
    height: 2006,
    alt: {
      en: "Agota standing with her dog in the hills",
      es: "Agota de pie con su perro en las colinas",
      pt: "Agota em pé com o seu cão nas colinas",
    },
  };
  const doors = [
    {
      href: "/people" as const,
      title: copy.home.peopleTitle,
      body: copy.home.peopleBody,
      price: copy.home.peoplePrice
        .replace("{session}", formatEuro(locale, openingPrice(catalog, "portraits") || 175))
        .replace("{elopement}", formatEuro(locale, openingPrice(catalog, "elopements") || 690)),
      image: imageById(settings.doorPeopleId),
      cta: copy.common.explore,
    },
    {
      href: "/experiences" as const,
      title: copy.home.experiencesTitle,
      body: copy.home.experiencesBody,
      price: copy.home.experiencesPrice.replace(
        "{retreat}",
        formatEuro(locale, openingPrice(catalog, "retreats") || 400),
      ),
      image: imageById(settings.doorExperiencesId),
      cta: copy.common.explore,
    },
    {
      href: "/places" as const,
      title: copy.home.placesTitle,
      body: copy.home.placesBody,
      price: copy.home.placesPrice.replace("{places}", formatEuro(locale, openingPrice(catalog, "places") || 475)),
      image: imageById(settings.doorPlacesId),
      cta: copy.common.explore,
    },
  ];

  // Preload only the hero that shows at each breakpoint (avoids double LCP fetch).
  preload(mobile.src, { as: "image", media: "(max-width: 767px)", fetchPriority: "high" });
  preload(hero.src, { as: "image", media: "(min-width: 768px)", fetchPriority: "high" });

  return (
    <>
      <section className="relative min-h-[100svh] overflow-hidden">
        <Image
          src={hero.src}
          alt={hero.alt[loc]}
          fill
          sizes="(max-width: 767px) 1px, 100vw"
          placeholder="blur"
          blurDataURL={hero.blur}
          className="hidden object-cover object-[center_30%] md:block"
        />
        <Image
          src={mobile.src}
          alt={mobile.alt[loc]}
          fill
          sizes="(max-width: 767px) 100vw, 1px"
          placeholder="blur"
          blurDataURL={mobile.blur}
          className="object-cover object-center md:hidden"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-night via-night/40 to-night/20" />
        <div className="relative z-10 mx-auto flex min-h-[100svh] max-w-6xl flex-col justify-end px-4 pt-28 pb-16 md:px-6">
          <div className="fx-enter">
            <OmMark className="h-10 w-10" />
            <p className="mt-4 text-xs tracking-[0.22em] text-ember uppercase">Oracle of Freedom</p>
          </div>
          <h1 className="fx-enter fx-d1 mt-3 max-w-4xl font-serif text-[2.4rem] leading-[1.05] text-white sm:text-5xl md:text-7xl">
            {copy.home.title}
          </h1>
          <p className="fx-enter fx-d2 mt-5 max-w-xl text-lg text-sand/90">{copy.home.dek}</p>
          <div className="fx-enter fx-d3">
            <StayBanners locale={loc} tone="photo" />
          </div>
          <div className="fx-enter fx-d4 mt-6 flex flex-wrap gap-3">
            <Button asChild variant="light" size="lg">
              <TrackedLink href="/inquire" placement="home_hero" locale={loc}>
                {copy.common.checkAvailability}
              </TrackedLink>
            </Button>
            <Button asChild variant="ghost" size="lg">
              <Link href="/portfolio">{copy.common.seeWork}</Link>
            </Button>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-4 pt-20 pb-8 md:px-6 md:pt-28">
        <h2 className="font-serif text-4xl md:text-5xl">{copy.home.doorsTitle}</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {doors.map((door) => (
            <Link key={door.href} href={door.href} className="fx-action-card group relative block aspect-[4/5] overflow-hidden rounded-[2rem] shadow-sm">
              <Image
                src={door.image.src}
                alt={door.image.alt[loc]}
                fill
                sizes="(max-width: 768px) 100vw, 33vw"
                placeholder="blur"
                blurDataURL={door.image.blur}
                className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.025]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-night via-night/20 to-transparent opacity-90 transition-opacity duration-300 group-hover:opacity-100" />
              <div className="absolute inset-x-0 bottom-0 z-[2] p-5 text-sand">
                <h3 className="font-serif text-4xl">{door.title}</h3>
                <p className="mt-2 text-sm text-sand/85">{door.body}</p>
                <p className="mt-3 text-sm text-ember">{door.price}</p>
                <p className="fx-cta-link mt-3 text-sm underline underline-offset-4">{door.cta}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-20 md:grid-cols-[1.1fr_0.9fr] md:px-6 md:py-28">
        <p className="font-quote text-3xl leading-snug text-ink md:text-5xl">{copy.home.manifesto}</p>
        <Image
          src={about.src}
          alt={about.alt[loc]}
          width={about.width}
          height={about.height}
          placeholder="blur"
          blurDataURL={about.blur}
          className="aspect-[4/5] w-full rounded-[2rem] object-cover"
          sizes="(max-width: 768px) 100vw, 40vw"
        />
      </section>

      <section className="mt-16 bg-clay/70">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-16 md:grid-cols-3 md:px-6">
          <h2 className="font-serif text-4xl md:col-span-3">{copy.home.howTitle}</h2>
          {copy.home.how.map((item) => (
            <article key={item.title}>
              <h3 className="font-serif text-2xl">{item.title}</h3>
              <p className="mt-2 text-ink/80">{item.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 md:px-6">
        <div className="mb-8 flex items-end justify-between gap-4">
          <h2 className="font-serif text-4xl">{copy.home.featuredTitle}</h2>
          <Link href="/portfolio" className="text-sm text-terracotta-ink underline underline-offset-4">
            {copy.common.viewPortfolio}
          </Link>
        </div>
        <GalleryGrid
          images={featured}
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
        {homeFilms.length > 0 ? (
          <div className="mt-16">
            <VideoGrid films={homeFilms} locale={loc} variant="plain" foldMobile tone="light" />
          </div>
        ) : null}
      </section>

      {shouldShowWorkedWith(workedWith) ? (
        <WorkedWithStrip locale={loc} workedWith={workedWith} />
      ) : null}

      <Testimonials
        items={reviews}
        locale={loc}
        title={copy.home.wordsTitle}
        foldAfter={4}
      />

      <section className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-8 md:grid-cols-2 md:px-6">
        <Image
          src={aboutTeaser.src}
          alt={aboutTeaser.alt[loc]}
          width={aboutTeaser.width}
          height={aboutTeaser.height}
          className="h-auto w-full rounded-[2rem]"
          sizes="(max-width: 768px) 100vw, 50vw"
        />
        <div>
          <p className="text-lg">{copy.home.about}</p>
          <Button asChild className="mt-6">
            <Link href="/about">{copy.common.meet}</Link>
          </Button>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 md:px-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-serif text-4xl">{copy.home.journalTitle}</h2>
            <p className="mt-2 text-ink/70">{copy.home.journalDek}</p>
          </div>
          <Link href="/journal" className="text-sm text-terracotta-ink underline underline-offset-4">
            {copy.common.readGuides}
          </Link>
        </div>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {journalPosts.map((post) => (
            <Link
              key={post.id}
              href={{ pathname: "/journal/[slug]", params: { slug: post.slugs[loc] } }}
              className="fx-action-card rounded-3xl bg-clay/50 p-6 hover:bg-clay"
            >
              {post.coverMediaId ? (
                <Image
                  src={`/api/media/${post.coverMediaId}`}
                  alt={post.coverAlt[loc] || post.title[loc]}
                  width={1200}
                  height={700}
                  unoptimized
                  className="mb-4 h-auto w-full rounded-2xl"
                />
              ) : null}
              <h3 className="font-serif text-2xl">{post.title[loc]}</h3>
              <p className="mt-3 text-sm text-ink/75">{post.description[loc]}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="grain bg-night text-sand">
        <div className="relative z-10 mx-auto max-w-3xl px-4 py-20 text-center md:px-6">
          <h2 className="font-serif text-4xl md:text-6xl">{copy.home.closingTitle}</h2>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button asChild variant="light">
              <TrackedLink href="/inquire" placement="home_closing" locale={loc}>
                {copy.common.checkAvailability}
              </TrackedLink>
            </Button>
            <Button asChild variant="ghost">
              <TrackedAnchor
                eventName="Instagram tap"
                placement="home_closing"
                locale={loc}
                href={settings.instagramUrl}
              >
                {copy.home.follow}
              </TrackedAnchor>
            </Button>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 md:px-6">
        <div className="mb-6 flex items-end justify-between">
          <h2 className="font-serif text-3xl">Instagram</h2>
          <TrackedAnchor
            eventName="Instagram tap"
            placement="home_instagram_header"
            locale={loc}
            href={settings.instagramUrl}
            className="text-sm text-terracotta-ink underline underline-offset-4"
          >
            @{settings.instagram}
          </TrackedAnchor>
        </div>
        <p className="mb-4 text-sm text-ink/60">{copy.home.igNote}</p>
        <div className="grid grid-cols-3 gap-2 md:grid-cols-6">
          {featured
            .slice(0, 6)
            .map((image) => (
              <TrackedAnchor
                key={image.id}
                eventName="Instagram tap"
                placement="home_instagram_grid"
                locale={loc}
                href={settings.instagramUrl}
                className="group relative aspect-square overflow-hidden rounded-2xl"
              >
                <Image src={image.src} alt={image.alt[loc]} fill sizes="16vw" className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]" />
              </TrackedAnchor>
            ))}
        </div>
      </section>
    </>
  );
}
