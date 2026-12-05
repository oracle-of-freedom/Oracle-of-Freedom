/**
 * Published "from" rates for first-email decks.
 * Checked 28 Nov 2026 against the public price pages.
 *
 * content/packages.json does not map cleanly onto the approved table:
 * the retreat reels add-on is €185 there, and €235 on the approved list.
 * The picker uses this table so a deck follows the approved figures.
 * EUR to USD is 1.10, each line rounded half up to a whole dollar.
 */

export const RATE_LINE_KINDS = [
  "creative",
  "licence",
  "gear",
  "travel",
  "rush",
  "addon",
  "other",
] as const;

export type RateLineKind = (typeof RATE_LINE_KINDS)[number];

export type PublishedRate = {
  id: string;
  label: string;
  eur: number;
  kind: RateLineKind;
  /** Public page the figure was read from. */
  sourcePage: string;
  note?: string;
};

/** Half up division for positive integers. */
export function roundHalfUp(numerator: number, denominator: number) {
  const negative = numerator < 0;
  const n = Math.abs(Math.trunc(numerator));
  const d = Math.abs(Math.trunc(denominator));
  if (!d) return 0;
  const q = Math.floor(n / d);
  const r = n % d;
  const rounded = r * 2 >= d ? q + 1 : q;
  return negative ? -rounded : rounded;
}

/** EUR x 1.10, half up to a whole dollar. */
export function eurToUsd(eur: number) {
  if (!Number.isFinite(eur)) return 0;
  return roundHalfUp(Math.round(eur) * 110, 100);
}

export const PUBLISHED_RATES: PublishedRate[] = [
  {
    id: "stay-photo",
    label: "Stay content day, photographs only",
    eur: 475,
    kind: "creative",
    sourcePage: "/places",
  },
  {
    id: "stay-film",
    label: "Stay film (short film plus vertical cuts)",
    eur: 650,
    kind: "creative",
    sourcePage: "/places",
  },
  {
    id: "stay-bundle",
    label: "Stay day, photo + video (published bundle)",
    eur: 875,
    kind: "creative",
    sourcePage: "/places",
  },
  {
    id: "stay-drone-story",
    label: "Drone photo + film add-on (on a content day)",
    eur: 250,
    kind: "addon",
    sourcePage: "/places",
  },
  {
    id: "stay-drone-stills",
    label: "Drone stills add-on (on a content day)",
    eur: 150,
    kind: "addon",
    sourcePage: "/places",
  },
  {
    id: "aerial-stills",
    label: "Aerial stills mini (standalone)",
    eur: 185,
    kind: "creative",
    sourcePage: "/places",
  },
  {
    id: "aerial-story",
    label: "Aerial story, photo + film (standalone)",
    eur: 295,
    kind: "creative",
    sourcePage: "/places",
  },
  {
    id: "retreat-day",
    label: "Retreat, 1 day (150+ photos, commercial licence)",
    eur: 400,
    kind: "creative",
    sourcePage: "/retreats-gatherings",
  },
  {
    id: "retreat-3-days",
    label: "Retreat, 3 days (photos, 5 reels, facilitator portraits, licence)",
    eur: 1000,
    kind: "creative",
    sourcePage: "/retreats-gatherings",
  },
  {
    id: "retreat-drone-story",
    label: "Retreat drone stills + video add-on",
    eur: 285,
    kind: "addon",
    sourcePage: "/retreats-gatherings",
  },
  {
    id: "retreat-drone-stills",
    label: "Retreat drone stills add-on",
    eur: 185,
    kind: "addon",
    sourcePage: "/retreats-gatherings",
  },
  {
    id: "retreat-reels",
    label: "Retreat reels add-on (3 vertical reels, 1-day retreat only)",
    eur: 235,
    kind: "addon",
    sourcePage: "/retreats-gatherings",
    note: "Only with a 1-day retreat. The 3-day retreat already includes 5 reels.",
  },
  {
    id: "festival-day",
    label: "Festival or event day, photographs",
    eur: 550,
    kind: "creative",
    sourcePage: "/festivals-artists",
  },
  {
    id: "festival-aftermovie",
    label: "Festival aftermovie, per day",
    eur: 500,
    kind: "creative",
    sourcePage: "/festivals-artists",
  },
  {
    id: "festival-bundle",
    label: "Festival day photo + aftermovie (published bundle)",
    eur: 895,
    kind: "creative",
    sourcePage: "/festivals-artists",
  },
  {
    id: "festival-half",
    label: "Festival half day, photographs",
    eur: 330,
    kind: "creative",
    sourcePage: "/festivals-artists",
  },
  {
    id: "reels-pack",
    label: "Reels pack",
    eur: 365,
    kind: "addon",
    sourcePage: "/festivals-artists",
  },
  {
    id: "festival-drone",
    label: "Drone hop, same day (on a booked festival day)",
    eur: 165,
    kind: "addon",
    sourcePage: "/festivals-artists",
  },
];

export function rateById(id: string) {
  return PUBLISHED_RATES.find((rate) => rate.id === id);
}

export function rateUsd(id: string) {
  const rate = rateById(id);
  return rate ? eurToUsd(rate.eur) : 0;
}
