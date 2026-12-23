import type { Locale, StaticPathname } from "@/i18n/routing";
import { posts as builtInPosts } from "@/content/journal";

export type JournalServiceId =
  | "portraits"
  | "elopements"
  | "retreats"
  | "festivals"
  | "places"
  | "experiences";

export const JOURNAL_SERVICE_PATHS: Record<JournalServiceId, StaticPathname> = {
  portraits: "/portraits-engagement",
  elopements: "/boho-elopements",
  retreats: "/retreats-gatherings",
  festivals: "/festivals-artists",
  places: "/places",
  experiences: "/experiences",
};

/** Inquiry form values. Same keys in EN, ES and PT. Experiences has no single form option. */
const JOURNAL_INQUIRY_SERVICE: Partial<Record<JournalServiceId, string>> = {
  portraits: "portraits",
  elopements: "elopement",
  retreats: "retreat",
  festivals: "festival",
  places: "place",
};

export function inquiryServiceForJournal(service: JournalServiceId | "" | undefined) {
  if (!service) return undefined;
  return JOURNAL_INQUIRY_SERVICE[service];
}

const RETREAT_JOURNAL_SLUGS = new Set(["photograph-your-retreat", "fotografiar-tu-retiro", "fotografar-o-teu-retiro"]);

/** Built-in retreat guide, including its Spanish and Portuguese slugs. */
export function isRetreatJournalPost(post: { id: string; slugs: JournalText }) {
  if (post.id === "retreat") return true;
  return (["en", "es", "pt"] as const).some((locale) => RETREAT_JOURNAL_SLUGS.has(post.slugs[locale]));
}

/** First paragraph, then the rest of the journal body. */
export function splitJournalIntro(body: string) {
  const source = body.trim();
  const match = /\n\n+/.exec(source);
  if (!match || match.index === undefined) return { intro: source, rest: "" };
  return {
    intro: source.slice(0, match.index).trim(),
    rest: source.slice(match.index).trim(),
  };
}

export type JournalStatus = "draft" | "published";
export type JournalText = Record<Locale, string>;

export type LiveJournalPost = {
  id: string;
  createdAt: string;
  updatedAt: string;
  date: string;
  status: JournalStatus;
  service: JournalServiceId;
  slugs: JournalText;
  title: JournalText;
  description: JournalText;
  keywords: JournalText;
  body: JournalText;
  coverMediaId?: string;
  coverAlt: JournalText;
};

export type JournalPostEntry = {
  id: string;
  builtIn: boolean;
  createdAt: string;
  updatedAt: string;
  date: string;
  status: JournalStatus;
  service: JournalServiceId;
  servicePath: StaticPathname;
  slugs: JournalText;
  title: JournalText;
  description: JournalText;
  keywords: JournalText;
  body: JournalText;
  coverMediaId?: string;
  coverAlt: JournalText;
};

const TEXT_LIMITS = {
  title: 140,
  description: 220,
  keywords: 300,
  slug: 120,
  body: 12000,
  alt: 200,
} as const;

const idPattern = /^[A-Za-z0-9-]{8,80}$/;
const mediaIdPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const datePattern = /^\d{4}-\d{2}-\d{2}$/;

export function stripDashPunctuation(value: string) {
  return value
    .replace(/\r\n?/g, "\n")
    .replace(/[—–]/g, ",")
    .replace(/[^\S\n]{2,}/g, " ")
    .trim();
}

function text(value: unknown, max: number) {
  return typeof value === "string" ? stripDashPunctuation(value).slice(0, max) : "";
}

function localeText(value: unknown, max: number): JournalText {
  const row = value && typeof value === "object" ? (value as Record<string, unknown>) : {};
  return {
    en: text(row.en, max),
    es: text(row.es, max),
    pt: text(row.pt, max),
  };
}

function stamp(value: unknown) {
  const date = typeof value === "string" ? new Date(value) : null;
  return date && !Number.isNaN(date.getTime()) ? date.toISOString() : new Date(0).toISOString();
}

function serviceId(value: unknown): JournalServiceId {
  if (value === "portraits" || value === "elopements" || value === "retreats" || value === "festivals" || value === "places" || value === "experiences") {
    return value;
  }
  return "portraits";
}

function parseLivePost(value: unknown): LiveJournalPost | null {
  if (!value || typeof value !== "object") return null;
  const row = value as Record<string, unknown>;
  const id = typeof row.id === "string" && idPattern.test(row.id) ? row.id : "";
  if (!id) return null;
  const slugs = localeText(row.slugs, TEXT_LIMITS.slug);
  if (!slugs.en) return null;
  const title = localeText(row.title, TEXT_LIMITS.title);
  const body = localeText(row.body, TEXT_LIMITS.body);
  if (!title.en || !body.en) return null;
  const coverMediaId = typeof row.coverMediaId === "string" && mediaIdPattern.test(row.coverMediaId) ? row.coverMediaId : undefined;
  return {
    id,
    createdAt: stamp(row.createdAt),
    updatedAt: stamp(row.updatedAt),
    date: typeof row.date === "string" && datePattern.test(row.date) ? row.date : new Date().toISOString().slice(0, 10),
    status: row.status === "draft" ? "draft" : "published",
    service: serviceId(row.service),
    slugs,
    title,
    description: localeText(row.description, TEXT_LIMITS.description),
    keywords: localeText(row.keywords, TEXT_LIMITS.keywords),
    body,
    ...(coverMediaId ? { coverMediaId } : {}),
    coverAlt: localeText(row.coverAlt, TEXT_LIMITS.alt),
  };
}

export function parseLiveJournal(value: unknown): LiveJournalPost[] {
  if (!Array.isArray(value)) return [];
  return value.map(parseLivePost).filter((item): item is LiveJournalPost => item !== null);
}

function builtInServiceFromPath(path: StaticPathname): JournalServiceId {
  if (path === "/boho-elopements") return "elopements";
  if (path === "/retreats-gatherings") return "retreats";
  if (path === "/festivals-artists") return "festivals";
  if (path === "/places") return "places";
  if (path === "/experiences") return "experiences";
  return "portraits";
}

export function mergedJournalPosts(live: LiveJournalPost[]): JournalPostEntry[] {
  const builtIn: JournalPostEntry[] = builtInPosts.map((post) => ({
    id: post.id,
    builtIn: true,
    createdAt: `${post.date}T00:00:00.000Z`,
    updatedAt: `${post.date}T00:00:00.000Z`,
    date: post.date,
    status: "published",
    service: builtInServiceFromPath(post.service),
    servicePath: post.service,
    slugs: post.slugs,
    title: post.title,
    description: post.description,
    keywords: post.keywords,
    body: post.body,
    coverAlt: { en: "", es: "", pt: "" },
  }));
  const added: JournalPostEntry[] = live.map((post) => ({
    ...post,
    builtIn: false,
    servicePath: JOURNAL_SERVICE_PATHS[post.service],
  }));
  return [...builtIn, ...added];
}

export function hasLocaleContent(post: JournalPostEntry, locale: Locale) {
  return Boolean(post.title[locale].trim() && post.body[locale].trim() && post.slugs[locale].trim());
}

/** Locales that have a real translation, in site order. Used for hreflang. */
export function contentLocales(post: JournalPostEntry): Locale[] {
  return (["en", "es", "pt"] as const).filter((locale) => hasLocaleContent(post, locale));
}

export function publishedJournalPosts(all: JournalPostEntry[]) {
  return all
    .filter((post) => post.status === "published")
    .sort((a, b) => b.date.localeCompare(a.date) || b.updatedAt.localeCompare(a.updatedAt));
}

export function hasSlugConflict(all: JournalPostEntry[], currentId: string | undefined, slugs: JournalText) {
  return all.some((post) => {
    if (currentId && post.id === currentId) return false;
    return (["en", "es", "pt"] as const).some(
      (locale) => Boolean(slugs[locale] && post.slugs[locale] && slugs[locale] === post.slugs[locale]),
    );
  });
}

export function homepageJournalPosts(all: JournalPostEntry[], locale: Locale, limit = 3) {
  return publishedJournalPosts(all).filter((post) => hasLocaleContent(post, locale)).slice(0, limit);
}

export const JOURNAL_TEXT_LIMITS = TEXT_LIMITS;
