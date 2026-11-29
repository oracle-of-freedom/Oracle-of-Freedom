import type { Locale } from "@/i18n/routing";
import { getCopy } from "@/content";
import { formatFrom, settings } from "@/lib/content";
import type { PricedPackage } from "@/lib/pricing";
import { openingPrice } from "@/lib/pricing";
import {
  DEFAULT_PROFILE_TERMS,
  type ProfileLocalText,
  type ProfileServiceId,
  type ProfileSettings,
} from "@/lib/profile-settings";

export {
  DEFAULT_PROFILE_TERMS,
  PROFILE_LIMITS,
  PROFILE_SERVICE_IDS,
  emptyProfileServiceDescriptions,
  emptyProfileSettings,
  isProfilePublished,
  parseProfileSettings,
  type ProfileServiceId,
  type ProfileSettings,
} from "@/lib/profile-settings";

function pickText(value: ProfileLocalText, locale: Locale) {
  return value[locale]?.trim() || value.en;
}

/** Display names for the profile service list (not prices). */
export const PROFILE_SERVICE_NAMES: Record<ProfileServiceId, ProfileLocalText> = {
  retreats: {
    en: "Retreats and gatherings",
    es: "Retiros y encuentros",
    pt: "Retiros e encontros",
  },
  festivals: {
    en: "Festivals and artists",
    es: "Festivales y artistas",
    pt: "Festivais e artistas",
  },
  places: {
    en: "Places and stays",
    es: "Lugares y alojamientos",
    pt: "Lugares e alojamentos",
  },
  elopements: {
    en: "Elopements and small weddings",
    es: "Elopements y bodas pequeñas",
    pt: "Elopements e casamentos pequenos",
  },
  portraits: {
    en: "Portraits",
    es: "Retratos",
    pt: "Retratos",
  },
  drone: {
    en: "Drone add-on",
    es: "Complemento de drone",
    pt: "Extra de drone",
  },
};

/** Terms: saved text, else the default for that language (with EN fallback). */
export function resolveProfileTerms(terms: ProfileLocalText, locale: Locale): string {
  const saved = pickText(terms, locale);
  if (saved) return saved;
  return pickText(DEFAULT_PROFILE_TERMS, locale) || DEFAULT_PROFILE_TERMS.en;
}

/** Service one-liners: Studio text, else the existing service-page dek (drone stays empty). */
export function defaultServiceDescription(service: ProfileServiceId, locale: Locale): string {
  if (service === "drone") return "";
  const copy = getCopy(locale);
  if (service === "retreats") return copy.retreats.dek;
  if (service === "festivals") return copy.festivals.dek;
  if (service === "places") return copy.places.dek;
  if (service === "elopements") return copy.elopements.dek;
  return copy.portraits.dek;
}

export function resolveServiceDescription(
  service: ProfileServiceId,
  descriptions: Record<ProfileServiceId, ProfileLocalText>,
  locale: Locale,
): string {
  const saved = pickText(descriptions[service], locale);
  if (saved) return saved;
  return defaultServiceDescription(service, locale);
}

/** Live "from" price for a profile service, read from the same catalog as the service pages. */
export function profileServiceFromPrice(
  catalog: PricedPackage[],
  service: ProfileServiceId,
): number | undefined {
  if (service === "drone") return droneAddonOpeningPrice(catalog);
  return openingPrice(catalog, service);
}

export function droneAddonOpeningPrice(items: PricedPackage[]): number | undefined {
  let lowest: number | undefined;
  for (const entry of items) {
    if (entry.kind !== "addon" || !entry.id.includes("drone") || !entry.visible || entry.listFrom == null) {
      continue;
    }
    const amount = entry.promoFrom ?? entry.listFrom;
    if (lowest == null || amount < lowest) lowest = amount;
  }
  return lowest;
}

export function formatProfileFromPrice(
  locale: Locale,
  service: ProfileServiceId,
  amount: number | undefined,
): string {
  if (amount == null) return "";
  return formatFrom(locale, amount, undefined, service === "drone");
}

export function profileUi(locale: Locale) {
  const en = locale === "en";
  const es = locale === "es";
  return {
    downloadPdf: en ? "Download PDF" : es ? "Descargar PDF" : "Descarregar PDF",
    whatIOffer: en ? "What I offer" : es ? "Qué ofrezco" : "O que ofereço",
    workedWith: en ? "Worked with" : es ? "He trabajado con" : "Trabalhei com",
    kindWords: en ? "Kind words" : es ? "Palabras amables" : "Palavras amáveis",
    contact: en ? "Contact" : es ? "Contacto" : "Contacto",
    website: en ? "Website" : es ? "Web" : "Site",
    email: "Email",
    whatsapp: "WhatsApp",
    instagram: "Instagram",
    portfolioQr: en ? "Portfolio" : es ? "Portafolio" : "Portefólio",
    brand: settings.brand,
    founder: settings.founder,
  };
}
