import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { JsonLd } from "@/components/json-ld";
import { JournalRetreatInquiry } from "@/components/journal-retreat-inquiry";
import { Markdown } from "@/components/markdown";
import { Button } from "@/components/ui/button";
import { getCopy } from "@/content";
import type { Locale } from "@/i18n/routing";
import { applyTokens } from "@/lib/delivery";
import { liveTokenMap } from "@/components/token-text";
import { absoluteUrl, pageMetadata } from "@/lib/seo";
import { contentLocales, inquiryServiceForJournal, isRetreatJournalPost, splitJournalIntro } from "@/lib/journal-live";
import { getJournalPostBySlug, getPublishedJournalPosts } from "@/lib/journal-public";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const loc = (locale === "es" || locale === "pt" ? locale : "en") as Locale;
  const post = await getJournalPostBySlug(loc, slug);
  if (!post) return {};
  const metadata = await pageMetadata({
    locale,
    title: post.title[loc],
    description: post.description[loc],
    keywords: post.keywords[loc],
    locales: contentLocales(post),
    hrefForLocale: (target) => ({ pathname: "/journal/[slug]", params: { slug: post.slugs[target] } }),
  });
  const image = post.coverMediaId ? absoluteUrl(`/api/media/${post.coverMediaId}`) : undefined;
  return {
    ...metadata,
    openGraph: {
      ...metadata.openGraph,
      type: "article",
      ...(image ? { images: [{ url: image, alt: post.coverAlt[loc] || post.title[loc] }] } : {}),
    },
  };
}

export default async function JournalPostPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const loc = (locale === "es" || locale === "pt" ? locale : "en") as Locale;
  const post = await getJournalPostBySlug(loc, slug);
  if (!post) notFound();
  const copy = getCopy(locale);
  const inquiryService = inquiryServiceForJournal(post.service);
  const body = applyTokens(post.body[loc], await liveTokenMap(loc));
  const showRetreatInquiry = isRetreatJournalPost(post);
  const { intro, rest } = showRetreatInquiry ? splitJournalIntro(body) : { intro: body, rest: "" };
  const related = (await getPublishedJournalPosts(loc)).filter((item) => item.id !== post.id).slice(0, 3);
  const postUrl = absoluteUrl(`/${loc}/journal/${post.slugs[loc]}`);
  const image = post.coverMediaId ? absoluteUrl(`/api/media/${post.coverMediaId}`) : undefined;

  return (
    <article className="mx-auto max-w-3xl px-4 py-16 md:px-6 md:py-24">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          headline: post.title[loc],
          description: post.description[loc],
          datePublished: post.date,
          dateModified: post.updatedAt,
          author: { "@type": "Person", name: "Agota Urbikaite" },
          inLanguage: loc,
          ...(image ? { image } : {}),
          url: postUrl,
        }}
      />
      <p className="text-xs tracking-[0.22em] text-terracotta-ink uppercase">
        <Link href="/journal">{copy.nav.journal}</Link>
      </p>
      <h1 className="mt-3 font-serif text-4xl leading-[1.1] md:text-6xl">{post.title[loc]}</h1>
      <time dateTime={post.date} className="mt-4 block text-sm text-ink/50">
        {post.date}
      </time>
      {post.coverMediaId ? (
        <div className="mt-8 overflow-hidden rounded-3xl">
          <Image src={`/api/media/${post.coverMediaId}`} alt={post.coverAlt[loc] || post.title[loc]} width={1600} height={900} className="h-auto w-full" unoptimized />
        </div>
      ) : null}
      <div className="mt-10">
        {showRetreatInquiry ? (
          <>
            <Markdown text={intro} />
            <JournalRetreatInquiry
              body={copy.journal.retreatInquiry.body}
              button={copy.journal.retreatInquiry.button}
              inquiryService={inquiryService}
            />
            {rest ? (
              <div className="mt-8">
                <Markdown text={rest} />
              </div>
            ) : null}
          </>
        ) : (
          <Markdown text={body} />
        )}
      </div>
      <div className="mt-12 flex flex-wrap items-center gap-4">
        <Button asChild>
          <Link href={post.servicePath}>
            {loc === "en" ? "See this service" : loc === "es" ? "Ver este servicio" : "Ver este serviço"}
          </Link>
        </Button>
        <Link
          href={
            inquiryService
              ? { pathname: "/inquire", query: { service: inquiryService } }
              : { pathname: "/inquire" }
          }
          className="text-sm text-terracotta-ink underline underline-offset-4"
        >
          {copy.journal.cta}
        </Link>
      </div>
      <aside className="mt-16 border-t border-ink/10 pt-8">
        <h2 className="font-serif text-3xl">{copy.journal.related}</h2>
        <ul className="mt-4 space-y-3">
          {related.map((item) => (
            <li key={item.id}>
              <Link
                href={{ pathname: "/journal/[slug]", params: { slug: item.slugs[loc] } }}
                className="text-terracotta-ink underline underline-offset-4 transition-colors duration-300 hover:text-terracotta"
              >
                {item.title[loc]}
              </Link>
            </li>
          ))}
        </ul>
      </aside>
    </article>
  );
}
