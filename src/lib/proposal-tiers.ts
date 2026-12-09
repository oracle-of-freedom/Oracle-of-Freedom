import { rateById, rateUsd, roundHalfUp, type RateLineKind } from "@/lib/proposal-rates";

/**
 * Same rounding as depositAmount in proposals.ts.
 * Kept here so tier maths does not import the proposal parser.
 */
export function tierDepositUsd(priceUsd: number, percent: number) {
  if (!Number.isFinite(priceUsd) || !Number.isFinite(percent)) return 0;
  return Math.round((priceUsd * percent) / 100);
}

export type TierLineInput = {
  id?: string;
  kind?: RateLineKind | string;
  label: string;
  valueUsd: number;
  note?: string;
};

export type TierInput = {
  id?: string;
  name: string;
  tagline: string;
  lines: TierLineInput[];
  discountPercent: number;
  priceOverrideUsd?: number;
};

export type TierQuote = {
  valueTotalUsd: number;
  discountPercent: number;
  priceUsd: number;
  saveUsd: number;
  savePercent: number;
  depositUsd: number;
};

export function defaultDiscountPercent(tierCount: number, index: number) {
  if (tierCount >= 3) {
    if (index <= 0) return 20;
    if (index === 1) return 15;
    return 10;
  }
  return index <= 0 ? 20 : 10;
}

export function clampDiscount(value: number) {
  if (!Number.isFinite(value)) return 0;
  return Math.min(30, Math.max(0, Math.round(value)));
}

/** value x (1 - discount), nearest $10, half up. Override wins when set. */
export function tierPriceUsd(valueUsd: number, discountPercent: number, priceOverrideUsd?: number) {
  if (priceOverrideUsd != null && Number.isFinite(priceOverrideUsd)) {
    return Math.max(0, Math.round(priceOverrideUsd));
  }
  const value = Math.max(0, Math.round(valueUsd));
  const keep = 100 - clampDiscount(discountPercent);
  return roundHalfUp(value * keep, 1000) * 10;
}

const MAX_INCLUDED_LINES = 4;

/**
 * Lines shown on a compact tier card.
 * Custom `includes` win. Otherwise the priced line labels are reused, with no prices.
 */
export function tierIncludedLines(tier: { includes?: string[]; lines: { label: string }[] }): string[] {
  const custom = (tier.includes || []).map((line) => line.trim()).filter(Boolean);
  const source = custom.length ? custom : tier.lines.map((line) => line.label.trim()).filter(Boolean);
  return source.slice(0, MAX_INCLUDED_LINES);
}

export function computeTier(tier: TierInput, depositPercent = 50): TierQuote {
  const valueTotalUsd = tier.lines.reduce((sum, line) => {
    const value = Number.isFinite(line.valueUsd) ? Math.round(line.valueUsd) : 0;
    return sum + Math.max(0, value);
  }, 0);
  const discountPercent = clampDiscount(tier.discountPercent);
  const priceUsd = tierPriceUsd(valueTotalUsd, discountPercent, tier.priceOverrideUsd);
  const saveUsd = valueTotalUsd - priceUsd;
  const savePercent = valueTotalUsd > 0 ? saveUsd / valueTotalUsd : 0;
  const depositUsd = tierDepositUsd(priceUsd, depositPercent);
  return { valueTotalUsd, discountPercent, priceUsd, saveUsd, savePercent, depositUsd };
}

export type TierIssue = { id: string; message: string };

const PLACEHOLDER_RE = /\[[^\]]+\]/;

export function tierIssues(
  tiers: TierInput[],
  depositPercent: number,
  extras?: { balanceLine?: string; deliveryLine?: string },
): TierIssue[] {
  const issues: TierIssue[] = [];
  const quotes = tiers.map((tier) => computeTier(tier, depositPercent));

  for (let i = 1; i < quotes.length; i++) {
    if (quotes[i]!.valueTotalUsd > quotes[i - 1]!.valueTotalUsd) {
      issues.push({ id: "tier-order", message: "Put the biggest option first." });
      break;
    }
  }

  tiers.forEach((tier, index) => {
    const quote = quotes[index]!;
    if (quote.priceUsd >= quote.valueTotalUsd) {
      issues.push({
        id: `tier-price-${index}`,
        message: `${tier.name.trim() || "An option"}: the price must sit below the value.`,
      });
    }
    if (quote.discountPercent < 9) {
      issues.push({
        id: `tier-discount-${index}`,
        message: `${tier.name.trim() || "An option"}: the discount is under 9%.`,
      });
    }
    const bits = [tier.name, tier.tagline, ...tier.lines.map((line) => line.label)];
    if (bits.some((bit) => PLACEHOLDER_RE.test(bit || ""))) {
      issues.push({
        id: `tier-placeholder-${index}`,
        message: `${tier.name.trim() || "An option"} still has placeholder text.`,
      });
    }
  });

  const smallest = quotes[quotes.length - 1];
  if (smallest && smallest.saveUsd < 65) {
    issues.push({
      id: "tier-save",
      message: "The saving on the smallest option is under $65.",
    });
  }

  const percent = Number.isFinite(depositPercent) ? depositPercent : 50;
  if (percent === 50) {
    const off = quotes.some((quote) => tierDepositUsd(quote.priceUsd, 50) !== quote.priceUsd / 2);
    if (off) {
      issues.push({
        id: "tier-deposit",
        message: "Deposit should be 50% of the price.",
      });
    }
  }

  const balance = extras?.balanceLine || "";
  const delivery = extras?.deliveryLine || "";
  if (PLACEHOLDER_RE.test(balance) || PLACEHOLDER_RE.test(delivery)) {
    issues.push({
      id: "tier-schedule",
      message: "Set the delivery window and when the balance is due.",
    });
  }

  return issues;
}

export type RatePresetId = "stay" | "retreat" | "festival";

type PresetLine = { rateId: string; label?: string; qty?: number };

type PresetTier = {
  name: string;
  tagline: string;
  lines: PresetLine[];
};

const PRESETS: Record<RatePresetId, PresetTier[]> = {
  stay: [
    {
      name: "Two-day content library",
      tagline: "Stills, a short film and aerial from two calm days.",
      lines: [
        { rateId: "stay-bundle", label: "Stay day, photo and video" },
        { rateId: "stay-bundle", label: "Stay day, photo and video, day 2" },
        { rateId: "stay-drone-story" },
      ],
    },
    {
      name: "One day, photo, film and aerial",
      tagline: "One content day with stills, a short film and drone.",
      lines: [{ rateId: "stay-bundle" }, { rateId: "stay-drone-story" }],
    },
    {
      name: "Photo day with aerial stills",
      tagline: "Photographs of the stay, plus aerial stills.",
      lines: [{ rateId: "stay-photo" }, { rateId: "stay-drone-stills" }],
    },
  ],
  retreat: [
    {
      name: "Venue and retreat story, 4 days",
      tagline: "Three retreat days, one stay day, and aerial.",
      lines: [
        { rateId: "retreat-3-days" },
        { rateId: "stay-bundle", label: "Stay day, photo and video" },
        { rateId: "stay-drone-story" },
      ],
    },
    {
      name: "Retreat story with aerial",
      tagline: "Three retreat days plus drone stills and video.",
      lines: [{ rateId: "retreat-3-days" }, { rateId: "retreat-drone-story" }],
    },
    {
      name: "One retreat day with reels",
      tagline: "One retreat day plus three vertical reels.",
      lines: [{ rateId: "retreat-day" }, { rateId: "retreat-reels" }],
    },
  ],
  festival: [
    {
      name: "Full festival story",
      tagline: "Three days of photo and film, reels, and a drone hop.",
      lines: [
        { rateId: "festival-bundle", qty: 3, label: "Festival day photo and aftermovie, 3 days" },
        { rateId: "reels-pack" },
        { rateId: "festival-drone" },
      ],
    },
    {
      name: "Two peak days",
      tagline: "Two days of photo and film, plus a drone hop.",
      lines: [
        { rateId: "festival-bundle", qty: 2, label: "Festival day photo and aftermovie, 2 days" },
        { rateId: "festival-drone" },
      ],
    },
    {
      name: "One festival day",
      tagline: "Photographs and an aftermovie from one day.",
      lines: [{ rateId: "festival-bundle", label: "Festival day photo and aftermovie" }],
    },
  ],
};

function lineFromRate(spec: PresetLine, index: number, idFor: (prefix: string) => string) {
  const rate = rateById(spec.rateId);
  const qty = spec.qty && spec.qty > 1 ? spec.qty : 1;
  const unit = rateUsd(spec.rateId);
  return {
    id: idFor(`line_${index}`),
    kind: rate?.kind || "creative",
    label: spec.label || rate?.label || spec.rateId,
    valueUsd: unit * qty,
    ...(rate?.note ? { note: rate.note } : {}),
  };
}

/** Example tiers. Discounts follow position: 20 / 15 / 10. */
export function presetTiers(preset: RatePresetId, idFor: (prefix: string) => string = (prefix) => prefix): TierInput[] {
  return PRESETS[preset].map((tier, index, all) => ({
    id: idFor(`tier_${index}`),
    name: tier.name,
    tagline: tier.tagline,
    discountPercent: defaultDiscountPercent(all.length, index),
    lines: tier.lines.map((line, lineIndex) => lineFromRate(line, lineIndex, (prefix) => idFor(`${index}_${prefix}`))),
  }));
}
