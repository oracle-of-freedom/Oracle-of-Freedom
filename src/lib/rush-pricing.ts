import { formatEuro, formatFrom } from "@/lib/content";
import type { CatalogItem, PricedPackage } from "@/lib/pricing";

/** Express / priority add-ons priced as a percentage of the package with a minimum. */
export const RUSH_ADDON_IDS = [
  "portrait-film-express",
  "portrait-combo-express",
  "elopement-photo-express",
  "elopement-film-express",
  "festival-express-photos",
  "festival-express-teaser",
  "festival-express-weekend",
] as const;

export type RushAddonId = (typeof RUSH_ADDON_IDS)[number];

export const DEFAULT_RUSH_PERCENT = 25;

const RUSH_SET = new Set<string>(RUSH_ADDON_IDS);

export function isRushAddon(id: string): id is RushAddonId {
  return RUSH_SET.has(id);
}

/** Whole percent 0-100. Missing or invalid saved values fall back to 25. */
export function resolveRushPercent(
  id: string,
  saved?: { rushPercent?: number } | null,
  fallback = DEFAULT_RUSH_PERCENT,
): number | undefined {
  if (!isRushAddon(id)) return undefined;
  const raw = saved?.rushPercent;
  if (raw == null || !Number.isInteger(raw) || raw < 0 || raw > 100) return fallback;
  return raw;
}

/** Price label when P > 0. When P is 0, callers should use the flat from-price instead. */
export function formatRushPriceLabel(locale: string, percent: number, min: number) {
  const amount = formatEuro(locale, min);
  if (locale === "es") return `+${percent}% del paquete, mín. ${amount}`;
  if (locale === "pt") return `+${percent}% do pacote, mín. ${amount}`;
  return `+${percent}% of package, min ${amount}`;
}

/** Bullet explaining the rush fee. Only for P > 0. */
export function formatRushBullet(locale: string, percent: number, min: number) {
  const amount = formatEuro(locale, min);
  if (locale === "es") return `El ${percent}% del precio de tu paquete, nunca menos de ${amount}`;
  if (locale === "pt") return `${percent}% do preço do teu pacote, nunca menos de ${amount}`;
  return `${percent}% of your package price, never less than ${amount}`;
}

/** Opening phrase for the festival priority paragraph. */
export function formatWeekendPriority(locale: string, percent: number, min: number) {
  const amount = formatEuro(locale, min);
  if (percent <= 0) {
    if (locale === "es") return `La prioridad de un fin de semana completo empieza desde ${amount}`;
    if (locale === "pt") return `A prioridade de um fim de semana completo começa desde ${amount}`;
    return `Full weekend priority starts from ${amount}`;
  }
  if (locale === "es") return `La prioridad de un fin de semana completo es el ${percent}% del paquete de cobertura, mínimo ${amount}`;
  if (locale === "pt") return `A prioridade de um fim de semana completo é ${percent}% do pacote de cobertura, mínimo ${amount}`;
  return `Full weekend priority is ${percent}% of the coverage package, minimum ${amount}`;
}

/** Flat from-price for add-ons: never a range, even if catalog still has `to`. */
export function formatAddonFrom(
  locale: string,
  amount: number | undefined,
  unit?: CatalogItem["unit"],
  plus?: boolean,
) {
  return formatFrom(locale, amount, unit, true, plus ? { plus: true } : undefined);
}

export function rushPriceForDisplay(
  locale: string,
  item: Pick<PricedPackage, "id" | "listFrom" | "promoFrom" | "unit" | "plus" | "rushPercent" | "kind">,
  amount: number,
) {
  const percent = item.rushPercent;
  if (item.kind === "addon" && percent != null && percent > 0) {
    return formatRushPriceLabel(locale, percent, amount);
  }
  return formatAddonFrom(locale, amount, item.unit, item.kind === "addon" ? item.plus : undefined);
}

/** Guide passed to formatFrom: add-ons never use `to`. */
export function priceGuideForItem(item: Pick<CatalogItem, "kind" | "to" | "plus">) {
  if (item.kind === "addon") {
    return item.plus ? { plus: true as const } : undefined;
  }
  return { to: item.to, plus: item.plus };
}

export function expressRushDetail(
  locale: string,
  items: Array<{ rushPercent?: number; listFrom?: number; from?: number; plus?: boolean; kind?: string }>,
) {
  const parts: string[] = [];
  for (const item of items) {
    const min = item.listFrom ?? item.from;
    if (min == null) continue;
    const percent = item.rushPercent;
    if (percent != null && percent > 0) {
      parts.push(formatRushPriceLabel(locale, percent, min));
    } else {
      parts.push(formatAddonFrom(locale, min, undefined, item.plus));
    }
  }
  return parts.join("; ");
}

export function expressRushForGroup(
  locale: string,
  group: "portraits" | "elopements" | "retreats" | "festivals" | "places",
  catalog: PricedPackage[],
) {
  const ids =
    group === "portraits"
      ? ["portrait-film-express", "portrait-combo-express"]
      : group === "elopements"
        ? ["elopement-photo-express", "elopement-film-express"]
        : group === "festivals"
          ? ["festival-express-photos", "festival-express-teaser", "festival-express-weekend"]
          : [];
  const items = ids.map((id) => catalog.find((item) => item.id === id)).filter(Boolean) as PricedPackage[];
  return expressRushDetail(locale, items);
}
