import type { Locale } from "@/i18n/routing";
import type { GalleryImage, Testimonial } from "@/lib/content";
import { pickText, type LocalText } from "@/lib/live-content";
import type { WorkedWithView } from "@/lib/live-public";
import { publicWorkedWithClients } from "@/lib/worked-with";
import {
  PROFILE_SERVICE_NAMES,
  formatProfileFromPrice,
  profileServiceFromPrice,
  resolveProfileTerms,
  resolveServiceDescription,
  type ProfileServiceId,
  type ProfileSettings,
} from "@/lib/profile";
import type { PricedPackage } from "@/lib/pricing";

export type ProfileServiceRow = {
  id: ProfileServiceId;
  name: string;
  description: string;
  fromPrice: string;
  amount: number | undefined;
};

export type ProfilePhotoRow = {
  id: string;
  src: string;
  alt: string;
  width: number;
  height: number;
  blur: string;
  caption: string;
};

export type ProfileView = {
  published: boolean;
  positioning: string;
  bio: string;
  portrait: ProfilePhotoRow | null;
  photos: ProfilePhotoRow[];
  services: ProfileServiceRow[];
  workedWith: WorkedWithView["clients"];
  workedWithOriginalLogos: boolean;
  testimonials: Testimonial[];
  terms: string;
  showInstagram: boolean;
};

function photoCaption(image: GalleryImage, locale: Locale) {
  const caption = image.caption?.[locale]?.trim() || image.caption?.en?.trim() || "";
  return caption;
}

function toPhotoRow(image: GalleryImage, locale: Locale): ProfilePhotoRow {
  return {
    id: image.id,
    src: image.src,
    alt: image.alt[locale] || image.alt.en,
    width: image.width,
    height: image.height,
    blur: image.blur,
    caption: photoCaption(image, locale),
  };
}

function findPhoto(images: GalleryImage[], id: string) {
  return images.find((image) => image.id === id);
}

export function buildProfileView({
  profile,
  locale,
  catalog,
  portfolioImages,
  workedWith,
  reviewsById,
}: {
  profile: ProfileSettings;
  locale: Locale;
  catalog: PricedPackage[];
  portfolioImages: GalleryImage[];
  workedWith: WorkedWithView;
  reviewsById: Map<string, Testimonial>;
}): ProfileView {
  const positioning = pickText(profile.positioning, locale);
  const bio = pickText(profile.bio, locale);
  const portraitImage = profile.portraitPhotoId
    ? findPhoto(portfolioImages, profile.portraitPhotoId)
    : undefined;

  const photos = profile.photoIds
    .map((id) => findPhoto(portfolioImages, id))
    .filter((image): image is GalleryImage => Boolean(image))
    .map((image) => toPhotoRow(image, locale));

  const services = profile.services.map((id) => {
    const amount = profileServiceFromPrice(catalog, id);
    return {
      id,
      name: pickText(PROFILE_SERVICE_NAMES[id], locale),
      description: resolveServiceDescription(id, profile.serviceDescriptions, locale),
      fromPrice: formatProfileFromPrice(locale, id, amount),
      amount,
    };
  });

  const testimonials = profile.testimonialIds
    .map((id) => reviewsById.get(id))
    .filter((item): item is Testimonial => Boolean(item))
    .slice(0, 2);

  return {
    published: profile.published,
    positioning,
    bio,
    portrait: portraitImage ? toPhotoRow(portraitImage, locale) : null,
    photos,
    services,
    workedWith: publicWorkedWithClients(workedWith),
    workedWithOriginalLogos: workedWith.originalLogos,
    testimonials,
    terms: resolveProfileTerms(profile.terms, locale),
    showInstagram: profile.showInstagram,
  };
}

export function collectReviewOptions(
  bundled: Testimonial[],
  live: Array<{ id: string; name: string; quote: LocalText; hidden: boolean }>,
): Array<{ id: string; label: string }> {
  const options: Array<{ id: string; label: string }> = [];
  for (const item of bundled) {
    options.push({ id: item.id, label: item.name || item.id });
  }
  for (const item of live) {
    if (item.hidden) continue;
    options.push({ id: item.id, label: item.name || pickText(item.quote, "en").slice(0, 40) });
  }
  return options;
}
