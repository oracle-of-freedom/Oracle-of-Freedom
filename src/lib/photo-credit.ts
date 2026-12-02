import type { Locale } from "@/i18n/routing";

/** Service categories for portfolio photo credits. */
export const PHOTO_SERVICE_IDS = [
  "portraits",
  "elopements",
  "retreats",
  "festivals",
  "places",
] as const;

export type PhotoServiceId = (typeof PHOTO_SERVICE_IDS)[number];

export type PhotoCredit = {
  location: string;
  client: string;
  service: PhotoServiceId | "";
};

export const PHOTO_CREDIT_LIMITS = {
  location: 120,
  client: 120,
} as const;

const FOR_WORD: Record<Locale, string> = {
  en: "for",
  es: "para",
  pt: "para",
};

const AT_WORD: Record<Locale, string> = {
  en: "at",
  es: "en",
  pt: "em",
};

const SERVICE_LABELS: Record<Locale, Record<PhotoServiceId, string>> = {
  en: {
    portraits: "Portrait photography",
    elopements: "Elopement photography",
    retreats: "Retreat photography",
    festivals: "Festival photography",
    places: "Places photography",
  },
  es: {
    portraits: "Fotografía de retratos",
    elopements: "Fotografía de elopements",
    retreats: "Fotografía de retiros",
    festivals: "Fotografía de festivales",
    places: "Fotografía de alojamientos",
  },
  pt: {
    portraits: "Fotografia de retratos",
    elopements: "Fotografia de elopements",
    retreats: "Fotografia de retiros",
    festivals: "Fotografia de festivais",
    places: "Fotografia de alojamentos",
  },
};

/** Studio dropdown labels (EN/ES only, matching studio copy). */
export const PHOTO_SERVICE_STUDIO_LABELS = {
  en: {
    portraits: "Portraits & Couples",
    elopements: "Elopements",
    retreats: "Retreats & Gatherings",
    festivals: "Festivals & Artists",
    places: "Places",
  },
  es: {
    portraits: "Retratos y parejas",
    elopements: "Elopements",
    retreats: "Retiros y encuentros",
    festivals: "Festivales y artistas",
    places: "Lugares",
  },
} as const;

export function emptyPhotoCredit(): PhotoCredit {
  return { location: "", client: "", service: "" };
}

export function isPhotoServiceId(value: string): value is PhotoServiceId {
  return (PHOTO_SERVICE_IDS as readonly string[]).includes(value);
}

export function hasPhotoCredit(credit: PhotoCredit | undefined | null): boolean {
  if (!credit) return false;
  return Boolean(credit.location.trim() || credit.client.trim() || credit.service);
}

function cleanLine(value: string, max: number) {
  return value
    .replace(/[\u2014\u2013]/g, ", ")
    .replace(/\s+/g, " ")
    .replace(/,\s*,/g, ",")
    .trim()
    .slice(0, max);
}

export function normalizePhotoCredit(input: {
  location?: string | null;
  client?: string | null;
  service?: string | null;
}): PhotoCredit {
  const serviceRaw = (input.service ?? "").trim();
  return {
    location: cleanLine(String(input.location ?? ""), PHOTO_CREDIT_LIMITS.location),
    client: cleanLine(String(input.client ?? ""), PHOTO_CREDIT_LIMITS.client),
    service: isPhotoServiceId(serviceRaw) ? serviceRaw : "",
  };
}

export function parsePhotoCredit(value: unknown): PhotoCredit {
  if (!value || typeof value !== "object") return emptyPhotoCredit();
  const item = value as Record<string, unknown>;
  return normalizePhotoCredit({
    location: typeof item.location === "string" ? item.location : "",
    client: typeof item.client === "string" ? item.client : "",
    service: typeof item.service === "string" ? item.service : "",
  });
}

export function photoServiceLabel(service: PhotoServiceId, locale: Locale) {
  return SERVICE_LABELS[locale][service];
}

/**
 * Quiet caption under a portfolio photo.
 * Example: "Rewild Festival, Portugal · for Rewild · Festival photography"
 */
export function formatPhotoCreditLine(credit: PhotoCredit | undefined | null, locale: Locale): string | null {
  if (!credit || !hasPhotoCredit(credit)) return null;
  const parts: string[] = [];
  if (credit.location.trim()) parts.push(credit.location.trim());
  if (credit.client.trim()) parts.push(`${FOR_WORD[locale]} ${credit.client.trim()}`);
  if (credit.service) parts.push(photoServiceLabel(credit.service, locale));
  return parts.length > 0 ? parts.join(" · ") : null;
}

/**
 * What to show under a public film.
 * No tags: only the written line, so an untagged film stays as it is.
 * Tags: that same line, plus the photo-style credit line.
 */
export function filmCaptionView(label: string, credit: PhotoCredit | undefined | null, locale: Locale) {
  const written = label.trim();
  const creditLine = formatPhotoCreditLine(credit, locale);
  if (creditLine) return { kind: "credit" as const, label: written, creditLine };
  if (written) return { kind: "label" as const, text: written };
  return { kind: "none" as const };
}

/** Stronger alt when credit fields are filled; otherwise the stored alt. */
export function resolvePhotoAlt(storedAlt: string, credit: PhotoCredit | undefined | null, locale: Locale): string {
  const base = storedAlt.trim();
  if (!credit || !hasPhotoCredit(credit)) return base;
  const service = credit.service ? photoServiceLabel(credit.service, locale) : "";
  const location = credit.location.trim();
  const client = credit.client.trim();
  const forWord = FOR_WORD[locale];
  const atWord = AT_WORD[locale];

  if (service && location) return `${service} ${atWord} ${location}`;
  if (service && client) return `${service} ${forWord} ${client}`;
  if (service) return service;
  if (location && base) return `${base} ${atWord} ${location}`;
  if (location) return location;
  if (client && base) return `${base} ${forWord} ${client}`;
  return base;
}
