import type { Locale } from "@/i18n/routing";
import { stripDashPunctuation } from "@/lib/journal-live";

export type ProfileLocalText = Record<Locale, string>;

/** Services Agota can tick on the one-page profile. */
export const PROFILE_SERVICE_IDS = [
  "retreats",
  "festivals",
  "places",
  "elopements",
  "portraits",
  "drone",
] as const;

export type ProfileServiceId = (typeof PROFILE_SERVICE_IDS)[number];

export const PROFILE_LIMITS = {
  positioning: 180,
  bio: 600,
  serviceDescription: 160,
  terms: 220,
  photosMin: 3,
  photosMax: 4,
  testimonialsMax: 2,
} as const;

export type ProfileSettings = {
  published: boolean;
  positioning: ProfileLocalText;
  bio: ProfileLocalText;
  /** Gallery / live photo id for the optional portrait. */
  portraitPhotoId: string;
  /** 3 to 4 portfolio photo ids. */
  photoIds: string[];
  services: ProfileServiceId[];
  serviceDescriptions: Record<ProfileServiceId, ProfileLocalText>;
  testimonialIds: string[];
  terms: ProfileLocalText;
  showInstagram: boolean;
};

export const DEFAULT_PROFILE_TERMS: ProfileLocalText = {
  en: "50% deposit holds your dates. Travel and accommodation are listed separately.",
  es: "Un depósito del 50% reserva tus fechas. Viaje y alojamiento se detallan aparte.",
  pt: "Um depósito de 50% reserva as tuas datas. Viagem e alojamento são indicados à parte.",
};

export function emptyProfileServiceDescriptions(): Record<ProfileServiceId, ProfileLocalText> {
  return {
    retreats: { en: "", es: "", pt: "" },
    festivals: { en: "", es: "", pt: "" },
    places: { en: "", es: "", pt: "" },
    elopements: { en: "", es: "", pt: "" },
    portraits: { en: "", es: "", pt: "" },
    drone: { en: "", es: "", pt: "" },
  };
}

export function emptyProfileSettings(): ProfileSettings {
  return {
    published: false,
    positioning: { en: "", es: "", pt: "" },
    bio: { en: "", es: "", pt: "" },
    portraitPhotoId: "",
    photoIds: [],
    services: [],
    serviceDescriptions: emptyProfileServiceDescriptions(),
    testimonialIds: [],
    terms: { en: "", es: "", pt: "" },
    showInstagram: false,
  };
}

function text(value: unknown, max: number) {
  return typeof value === "string" ? stripDashPunctuation(value).slice(0, max) : "";
}

function localText(value: unknown, max: number): ProfileLocalText {
  const record = value && typeof value === "object" ? (value as Record<string, unknown>) : {};
  return {
    en: text(record.en, max),
    es: text(record.es, max),
    pt: text(record.pt, max),
  };
}

function parseServiceId(value: unknown): ProfileServiceId | null {
  return typeof value === "string" && (PROFILE_SERVICE_IDS as readonly string[]).includes(value)
    ? (value as ProfileServiceId)
    : null;
}

export function parseProfileSettings(value: unknown): ProfileSettings {
  const empty = emptyProfileSettings();
  if (!value || typeof value !== "object") return empty;
  const item = value as Record<string, unknown>;

  const services: ProfileServiceId[] = [];
  if (Array.isArray(item.services)) {
    for (const raw of item.services) {
      const id = parseServiceId(raw);
      if (id && !services.includes(id)) services.push(id);
    }
  }

  const descriptions = emptyProfileServiceDescriptions();
  const rawDesc =
    item.serviceDescriptions && typeof item.serviceDescriptions === "object"
      ? (item.serviceDescriptions as Record<string, unknown>)
      : {};
  for (const id of PROFILE_SERVICE_IDS) {
    descriptions[id] = localText(rawDesc[id], PROFILE_LIMITS.serviceDescription);
  }

  const photoIds = Array.isArray(item.photoIds)
    ? item.photoIds
        .filter((id): id is string => typeof id === "string" && id.trim().length > 0)
        .map((id) => id.trim().slice(0, 80))
        .slice(0, PROFILE_LIMITS.photosMax)
    : [];

  const testimonialIds = Array.isArray(item.testimonialIds)
    ? item.testimonialIds
        .filter((id): id is string => typeof id === "string" && id.trim().length > 0)
        .map((id) => id.trim().slice(0, 64))
        .slice(0, PROFILE_LIMITS.testimonialsMax)
    : [];

  return {
    published: item.published === true,
    positioning: localText(item.positioning, PROFILE_LIMITS.positioning),
    bio: localText(item.bio, PROFILE_LIMITS.bio),
    portraitPhotoId: text(item.portraitPhotoId, 80),
    photoIds,
    services,
    serviceDescriptions: descriptions,
    testimonialIds,
    terms: localText(item.terms, PROFILE_LIMITS.terms),
    showInstagram: item.showInstagram === true,
  };
}

export function isProfilePublished(profile: ProfileSettings) {
  return profile.published === true;
}
