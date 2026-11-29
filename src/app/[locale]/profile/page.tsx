import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { ProfilePageView } from "@/components/profile-page";
import { getPathname } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import type { Testimonial } from "@/lib/content";
import { siteUrl } from "@/lib/content";
import {
  applyTweak,
  bundledReviews,
  getLiveContent,
  getPortfolioImages,
  getWorkedWith,
  liveReviewToTestimonial,
} from "@/lib/live-public";
import { getCatalog } from "@/lib/offers";
import { isProfilePublished, profileUi } from "@/lib/profile";
import { profilePortfolioQrDataUrl } from "@/lib/profile-qr";
import { buildProfileView } from "@/lib/profile-view";
import { pageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const loc = (locale === "es" || locale === "pt" ? locale : "en") as Locale;
  const live = await getLiveContent();
  if (!isProfilePublished(live.profile)) {
    return { robots: { index: false, follow: false } };
  }
  const ui = profileUi(loc);
  return pageMetadata({
    locale: loc,
    title: `${ui.founder} · ${ui.brand}`,
    description: live.profile.positioning.en || live.profile.bio.en || ui.brand,
    hrefForLocale: () => "/profile",
    noIndex: true,
  });
}

export default async function ProfilePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const loc = (locale === "es" || locale === "pt" ? locale : "en") as Locale;

  const [live, catalog, workedWith, portfolioImages] = await Promise.all([
    getLiveContent(),
    getCatalog(),
    getWorkedWith(),
    getPortfolioImages(),
  ]);

  if (!isProfilePublished(live.profile)) notFound();

  const reviewsById = new Map<string, Testimonial>();
  for (const item of bundledReviews()) {
    reviewsById.set(item.id, applyTweak(item, live));
  }
  for (const review of live.reviews) {
    if (review.hidden) continue;
    reviewsById.set(review.id, liveReviewToTestimonial(review));
  }

  const view = buildProfileView({
    profile: live.profile,
    locale: loc,
    catalog,
    portfolioImages,
    workedWith,
    reviewsById,
  });

  const portfolioPath = getPathname({ locale: loc, href: "/portfolio" });
  const portfolioUrl = `${siteUrl()}${portfolioPath}`;
  const qrDataUrl = await profilePortfolioQrDataUrl(portfolioUrl);

  return (
    <ProfilePageView
      locale={loc}
      view={view}
      siteUrl={siteUrl()}
      portfolioUrl={portfolioUrl}
      qrDataUrl={qrDataUrl}
    />
  );
}
