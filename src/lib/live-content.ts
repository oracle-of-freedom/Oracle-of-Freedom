import type { Locale } from "@/i18n/routing";
import {
  emptyProfileSettings,
  parseProfileSettings,
  type ProfileSettings,
} from "@/lib/profile-settings";
import { emptyPhotoCredit, parsePhotoCredit, type PhotoCredit } from "@/lib/photo-credit";

export type { PhotoCredit, PhotoServiceId } from "@/lib/photo-credit";
export { PHOTO_SERVICE_IDS, PHOTO_CREDIT_LIMITS, formatPhotoCreditLine, resolvePhotoAlt } from "@/lib/photo-credit";

/**
 * Content Agota adds from the studio: reviews, photos and films.
 * It lives next to the repo content and is merged in when the public pages build.
 */

export const REVIEW_PAGE_IDS = [
  "home",
  "people",
  "portraits",
  "elopements",
  "retreats",
  "festivals",
  "places",
] as const;
export type ReviewPageId = (typeof REVIEW_PAGE_IDS)[number];

export const PHOTO_PAGE_IDS = [
  "home",
  "portfolio",
  "people",
  "experiences",
  "portraits",
  "elopements",
  "retreats",
  "festivals",
  "places",
] as const;
export type PhotoPageId = (typeof PHOTO_PAGE_IDS)[number];

/** Pages where Agota can tune the photo gallery look, separate from which photos appear. */
export const GALLERY_LAYOUT_PAGE_IDS = [
  "home",
  "people",
  "experiences",
  "portraits",
  "elopements",
  "retreats",
  "festivals",
  "places",
] as const;
export type GalleryLayoutPageId = (typeof GALLERY_LAYOUT_PAGE_IDS)[number];

export const GALLERY_STYLES = ["masonry", "grid", "spotlight"] as const;
export type GalleryStyle = (typeof GALLERY_STYLES)[number];

export const GALLERY_COLUMNS = [2, 3, 4] as const;
export type GalleryColumns = (typeof GALLERY_COLUMNS)[number];

export const GALLERY_GAPS = ["snug", "normal", "roomy"] as const;
export type GalleryGap = (typeof GALLERY_GAPS)[number];

export const GALLERY_MOBILE_VISIBLE = [2, 3, 4, 6, 0] as const;
export type GalleryMobileVisible = (typeof GALLERY_MOBILE_VISIBLE)[number];

export type GalleryLayout = {
  style: GalleryStyle;
  columns: GalleryColumns;
  gap: GalleryGap;
  /** Photos shown on phones before “view more”. 0 means show every photo. */
  mobileVisible: GalleryMobileVisible;
};

export const DEFAULT_GALLERY_LAYOUT: GalleryLayout = {
  style: "masonry",
  columns: 3,
  gap: "normal",
  mobileVisible: 3,
};

/** Portfolio filter tabs a photo can appear under, besides All. */
export const PORTFOLIO_TAB_IDS = [
  "portraits",
  "elopements",
  "retreats",
  "festivals",
  "djs",
  "fire",
  "places",
  "aerial",
] as const;
export type PortfolioTabId = (typeof PORTFOLIO_TAB_IDS)[number];

/** Same pages a photo can be placed on. The portfolio page then uses sections. */
export const VIDEO_PAGE_IDS = PHOTO_PAGE_IDS;
export type VideoPageId = (typeof VIDEO_PAGE_IDS)[number];

/**
 * Portfolio filters a film can play in.
 * "film" is the Film filter. The rest are the same sections as photos, including aerial.
 */
export const FILM_SECTION_IDS = ["film", ...PORTFOLIO_TAB_IDS] as const;
export type FilmSectionId = (typeof FILM_SECTION_IDS)[number];

/** Films saved before sections existed played in the Film filter when they were on the portfolio. */
export function defaultFilmSections(pages: readonly string[]) {
  return pages.includes("portfolio") ? ["film"] : [];
}

/** Read stored sections. A missing field keeps the old Film-filter behaviour. An empty list is intentional. */
export function storedFilmSections(pages: readonly string[], tabs: unknown, present: boolean) {
  if (!present) return defaultFilmSections(pages);
  if (!Array.isArray(tabs)) return [];
  return FILM_SECTION_IDS.filter((id) => tabs.includes(id));
}

/**
 * Aerial film uploaded 10 Dec 2026. It was saved before sections existed, on the portfolio page only,
 * which made it play in the Film filter. Place it on Places and Aerial / Drone until Agota saves a new choice.
 * A later save writes `tabs`, and this stops applying.
 */
export const AERIAL_FILM_ID = "ea946c3c-9c98-40f9-8b30-7c9675c9a80d";

export function migrateAerialFilmPlacement(
  id: string,
  pages: string[],
  tabs: string[],
  tabsPresent: boolean,
) {
  const stillOriginal = !tabsPresent && pages.length === 1 && pages[0] === "portfolio";
  if (id === AERIAL_FILM_ID && stillOriginal) {
    return { pages: ["portfolio", "places"], tabs: ["aerial"] };
  }
  return { pages, tabs };
}

export type LocalText = Record<Locale, string>;

/** Quick picks for the line under a review's name. Each one already has all three languages. */
export const SERVICE_PRESETS: LocalText[] = [
  { en: "Portrait session", es: "Sesión de retrato", pt: "Sessão de retrato" },
  { en: "Couples session", es: "Sesión de pareja", pt: "Sessão de casal" },
  { en: "Elopement", es: "Elopement", pt: "Elopement" },
  { en: "Wedding", es: "Boda", pt: "Casamento" },
  { en: "Retreat", es: "Retiro", pt: "Retiro" },
  { en: "Festival photos", es: "Fotos del festival", pt: "Fotos do festival" },
  { en: "Festival reels", es: "Reels del festival", pt: "Reels do festival" },
  { en: "Event aftermovie", es: "Aftermovie del evento", pt: "Aftermovie do evento" },
  { en: "DJ press kit", es: "Kit de prensa de DJ", pt: "Kit de imprensa de DJ" },
  { en: "DJ press kit and reels pack", es: "Kit de prensa de DJ y pack de reels", pt: "Kit de imprensa de DJ e pack de reels" },
  { en: "Live-set content", es: "Contenido del set en vivo", pt: "Conteúdo do set ao vivo" },
  { en: "Stay or venue", es: "Alojamiento o espacio", pt: "Alojamento ou espaço" },
];

export type LiveReview = {
  id: string;
  createdAt: string;
  quote: LocalText;
  /** Name and where the person is from, for example "India, Ireland". */
  name: string;
  /** The kind of service, for example "Festival aftermovie". */
  service: LocalText;
  pages: string[];
  /** Show before the older reviews on the pages it appears on. */
  first: boolean;
  hidden: boolean;
};

/** Changes to a review that ships with the site. The quote itself stays as it is. */
export type ReviewTweak = {
  name?: string;
  service?: LocalText;
  pages?: string[];
  hidden?: boolean;
};

export type LivePhoto = {
  id: string;
  createdAt: string;
  mediaId: string;
  width: number;
  height: number;
  blur: string;
  pages: string[];
  tabs: string[];
  first: boolean;
  alt: LocalText;
  /** Optional portfolio caption fields. Empty strings mean unused. */
  credit: PhotoCredit;
};

/**
 * Changes to a photo that ships with the site. The picture itself stays as it is.
 * It always carries the full placement, so the saved choice replaces the built-in one.
 */
export type PhotoTweak = {
  pages: string[];
  tabs: string[];
  /** A language left empty keeps the built-in description. */
  alt: LocalText;
  hidden: boolean;
  first: boolean;
  credit: PhotoCredit;
};

/**
 * Changes to a film that ships with the site. The link and the cover stay as they are.
 * It always carries the full placement, so the saved choice replaces the built-in one.
 */
export type VideoTweak = {
  pages: string[];
  /** Portfolio filters. The Film filter is "film". Aerial is "aerial". */
  tabs: string[];
  /** A language left empty keeps the built-in caption. */
  caption: LocalText;
  hidden: boolean;
  first: boolean;
  /** Optional portfolio caption. Missing on older saves means empty. */
  credit: PhotoCredit;
};

export type LiveVideo = {
  id: string;
  createdAt: string;
  platform: "youtube" | "instagram" | "file";
  /** External watch URL, or the studio media URL for uploaded films. */
  url: string;
  youtubeId?: string;
  embedUrl?: string;
  /** Stored film file for platform "file". */
  videoMediaId?: string;
  posterMediaId: string;
  posterWidth: number;
  posterHeight: number;
  caption: LocalText;
  /** Optional portfolio caption. Missing on older saves means empty. */
  credit: PhotoCredit;
  pages: string[];
  /** Portfolio filters, used when pages includes portfolio. */
  tabs: string[];
  first: boolean;
};

export type LiveContent = {
  reviews: LiveReview[];
  reviewTweaks: Record<string, ReviewTweak>;
  photos: LivePhoto[];
  photoTweaks: Record<string, PhotoTweak>;
  videos: LiveVideo[];
  videoTweaks: Record<string, VideoTweak>;
  /** Per-page gallery presentation. Missing pages use DEFAULT_GALLERY_LAYOUT. */
  galleryLayouts: Partial<Record<GalleryLayoutPageId, GalleryLayout>>;
  workedWith: WorkedWith;
  /** One-page profile for hotels, retreats and festivals. */
  profile: ProfileSettings;
};

export const LIMITS = {
  reviews: 300,
  photos: 400,
  videos: 60,
  workedWithClients: 120,
  quote: 1500,
  name: 120,
  workedWithLabel: 80,
  workedWithClientName: 80,
  service: 80,
  workedWithClientUrl: 500,
  alt: 200,
  caption: 160,
  location: 120,
  client: 120,
} as const;

export type WorkedWithClient = {
  id: string;
  name: string;
  url?: string;
  logoMediaId?: string;
  logoContentType?: string;
  /** Missing or true means the name is on. False hides it on the site and on new decks. */
  enabled?: boolean;
};

export type WorkedWith = {
  enabled: boolean;
  originalLogos: boolean;
  label: LocalText;
  clients: WorkedWithClient[];
};

export const DEFAULT_WORKED_WITH_LABEL: LocalText = {
  en: "Worked with",
  es: "Hemos trabajado con",
  pt: "Trabalhei com",
};

export function emptyLiveContent(): LiveContent {
  return {
    reviews: [],
    reviewTweaks: {},
    photos: [],
    photoTweaks: {},
    videos: [],
    videoTweaks: {},
    galleryLayouts: {},
    workedWith: {
      enabled: false,
      originalLogos: false,
      label: { en: "", es: "", pt: "" },
      clients: [],
    },
    profile: emptyProfileSettings(),
  };
}

function parseGalleryLayout(value: unknown): GalleryLayout | null {
  if (!value || typeof value !== "object") return null;
  const item = value as Partial<GalleryLayout>;
  if (
    !GALLERY_STYLES.includes(item.style as GalleryStyle) ||
    !GALLERY_COLUMNS.includes(item.columns as GalleryColumns) ||
    !GALLERY_GAPS.includes(item.gap as GalleryGap) ||
    !GALLERY_MOBILE_VISIBLE.includes(item.mobileVisible as GalleryMobileVisible)
  ) {
    return null;
  }
  return {
    style: item.style as GalleryStyle,
    columns: item.columns as GalleryColumns,
    gap: item.gap as GalleryGap,
    mobileVisible: item.mobileVisible as GalleryMobileVisible,
  };
}

function parseGalleryLayouts(value: unknown): LiveContent["galleryLayouts"] {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const out: LiveContent["galleryLayouts"] = {};
  for (const page of GALLERY_LAYOUT_PAGE_IDS) {
    const layout = parseGalleryLayout((value as Record<string, unknown>)[page]);
    if (layout) out[page] = layout;
  }
  return out;
}

export function resolveGalleryLayout(
  layouts: LiveContent["galleryLayouts"] | undefined,
  page: string,
): GalleryLayout {
  if ((GALLERY_LAYOUT_PAGE_IDS as readonly string[]).includes(page)) {
    return layouts?.[page as GalleryLayoutPageId] || DEFAULT_GALLERY_LAYOUT;
  }
  return DEFAULT_GALLERY_LAYOUT;
}

const idPattern = /^[A-Za-z0-9-]{8,64}$/;
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

export function isMediaId(value: unknown): value is string {
  return typeof value === "string" && uuidPattern.test(value);
}

export function mediaSrc(mediaId: string) {
  return `/api/media/${mediaId}`;
}

function text(value: unknown, max: number) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function localText(value: unknown, max: number): LocalText {
  const record = value && typeof value === "object" ? (value as Record<string, unknown>) : {};
  return { en: text(record.en, max), es: text(record.es, max), pt: text(record.pt, max) };
}

function ids(value: unknown, allowed: readonly string[]) {
  if (!Array.isArray(value)) return [];
  return allowed.filter((id) => value.includes(id));
}

function dimension(value: unknown) {
  const n = Number(value);
  return Number.isInteger(n) && n >= 1 && n <= 12000 ? n : 0;
}

function stamp(value: unknown) {
  const date = typeof value === "string" ? new Date(value) : null;
  return date && !Number.isNaN(date.getTime()) ? date.toISOString() : new Date(0).toISOString();
}

function parseReview(value: unknown): LiveReview | null {
  if (!value || typeof value !== "object") return null;
  const item = value as Record<string, unknown>;
  if (typeof item.id !== "string" || !idPattern.test(item.id)) return null;
  const quote = localText(item.quote, LIMITS.quote);
  if (!quote.en) return null;
  return {
    id: item.id,
    createdAt: stamp(item.createdAt),
    quote,
    name: text(item.name, LIMITS.name),
    service: localText(item.service, LIMITS.service),
    pages: ids(item.pages, REVIEW_PAGE_IDS),
    first: item.first === true,
    hidden: item.hidden === true,
  };
}

function parsePhoto(value: unknown): LivePhoto | null {
  if (!value || typeof value !== "object") return null;
  const item = value as Record<string, unknown>;
  if (typeof item.id !== "string" || !idPattern.test(item.id) || !isMediaId(item.mediaId)) return null;
  const width = dimension(item.width);
  const height = dimension(item.height);
  if (!width || !height) return null;
  const blur = typeof item.blur === "string" && item.blur.startsWith("data:image/") && item.blur.length < 3000 ? item.blur : "";
  return {
    id: item.id,
    createdAt: stamp(item.createdAt),
    mediaId: item.mediaId,
    width,
    height,
    blur,
    pages: ids(item.pages, PHOTO_PAGE_IDS),
    tabs: ids(item.tabs, PORTFOLIO_TAB_IDS),
    first: item.first === true,
    alt: localText(item.alt, LIMITS.alt),
    credit: item.credit != null ? parsePhotoCredit(item.credit) : emptyPhotoCredit(),
  };
}

function parseVideo(value: unknown): LiveVideo | null {
  if (!value || typeof value !== "object") return null;
  const item = value as Record<string, unknown>;
  if (typeof item.id !== "string" || !idPattern.test(item.id) || !isMediaId(item.posterMediaId)) return null;
  if (item.platform !== "youtube" && item.platform !== "instagram" && item.platform !== "file") return null;
  const url = text(item.url, 500);
  const embedUrl = text(item.embedUrl, 500);
  const youtubeId = text(item.youtubeId, 20);
  const videoMediaId = isMediaId(item.videoMediaId) ? item.videoMediaId : "";
  if (item.platform === "file") {
    if (!videoMediaId) return null;
  } else if (!url.startsWith("https://")) {
    return null;
  }
  const pages = ids(item.pages, VIDEO_PAGE_IDS);
  const tabsPresent = Object.prototype.hasOwnProperty.call(item, "tabs");
  const placement = migrateAerialFilmPlacement(
    item.id,
    pages,
    storedFilmSections(pages, item.tabs, tabsPresent),
    tabsPresent,
  );
  return {
    id: item.id,
    createdAt: stamp(item.createdAt),
    platform: item.platform,
    url: item.platform === "file" ? mediaSrc(videoMediaId) : url,
    ...(item.platform === "youtube" && /^[A-Za-z0-9_-]{11}$/.test(youtubeId) ? { youtubeId } : {}),
    ...(item.platform === "instagram" && embedUrl.startsWith("https://www.instagram.com/") ? { embedUrl } : {}),
    ...(item.platform === "file" ? { videoMediaId } : {}),
    posterMediaId: item.posterMediaId,
    posterWidth: dimension(item.posterWidth) || 1280,
    posterHeight: dimension(item.posterHeight) || 720,
    caption: localText(item.caption, LIMITS.caption),
    credit: item.credit != null ? parsePhotoCredit(item.credit) : emptyPhotoCredit(),
    pages: placement.pages,
    tabs: placement.tabs,
    first: item.first === true,
  };
}

function parseTweaks(value: unknown): Record<string, ReviewTweak> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const out: Record<string, ReviewTweak> = {};
  for (const [id, raw] of Object.entries(value as Record<string, unknown>)) {
    if (!/^[a-z0-9-]{2,40}$/.test(id)) continue;
    if (!raw || typeof raw !== "object") continue;
    const item = raw as Record<string, unknown>;
    const tweak: ReviewTweak = {};
    if (typeof item.name === "string") tweak.name = text(item.name, LIMITS.name);
    if (item.service) tweak.service = localText(item.service, LIMITS.service);
    if (Array.isArray(item.pages)) tweak.pages = ids(item.pages, REVIEW_PAGE_IDS);
    if (item.hidden === true) tweak.hidden = true;
    out[id] = tweak;
  }
  return out;
}

function parsePhotoTweaks(value: unknown): Record<string, PhotoTweak> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const out: Record<string, PhotoTweak> = {};
  for (const [id, raw] of Object.entries(value as Record<string, unknown>)) {
    if (!/^[a-z0-9-]{2,60}$/.test(id)) continue;
    if (!raw || typeof raw !== "object") continue;
    const item = raw as Record<string, unknown>;
    out[id] = {
      pages: ids(item.pages, PHOTO_PAGE_IDS),
      tabs: ids(item.tabs, PORTFOLIO_TAB_IDS),
      alt: localText(item.alt, LIMITS.alt),
      hidden: item.hidden === true,
      first: item.first === true,
      credit: item.credit != null ? parsePhotoCredit(item.credit) : emptyPhotoCredit(),
    };
  }
  return out;
}

function parseVideoTweaks(value: unknown): Record<string, VideoTweak> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const out: Record<string, VideoTweak> = {};
  for (const [id, raw] of Object.entries(value as Record<string, unknown>)) {
    if (!/^[a-z0-9-]{2,60}$/.test(id)) continue;
    if (!raw || typeof raw !== "object") continue;
    const item = raw as Record<string, unknown>;
    const pages = ids(item.pages, VIDEO_PAGE_IDS);
    out[id] = {
      pages,
      tabs: storedFilmSections(pages, item.tabs, Object.prototype.hasOwnProperty.call(item, "tabs")),
      caption: localText(item.caption, LIMITS.caption),
      hidden: item.hidden === true,
      first: item.first === true,
      credit: item.credit != null ? parsePhotoCredit(item.credit) : emptyPhotoCredit(),
    };
  }
  return out;
}

const blankLocalText = (): LocalText => ({ en: "", es: "", pt: "" });

/**
 * Save one film's portfolio caption without changing its pages, written line, or any photo.
 * A film that ships with the site keeps the placement already saved, or the built-in pages.
 * Returns false when a studio-added film id is not in the list.
 */
export function writeFilmCredit(
  content: LiveContent,
  id: string,
  credit: PhotoCredit,
  options: { bundled: boolean; defaultPages: readonly string[] },
): boolean {
  if (options.bundled) {
    const previous = content.videoTweaks[id];
    const pages = previous?.pages ?? [...options.defaultPages];
    content.videoTweaks[id] = {
      pages,
      tabs: previous?.tabs ?? defaultFilmSections(pages),
      caption: previous?.caption ?? blankLocalText(),
      hidden: previous?.hidden === true,
      first: previous?.first === true,
      credit,
    };
    return true;
  }
  const video = content.videos.find((item) => item.id === id);
  if (!video) return false;
  video.credit = credit;
  return true;
}

function mediaContentType(value: unknown) {
  const textValue = text(value, 100).toLowerCase();
  if (!textValue) return "";
  if (
    textValue === "image/png" ||
    textValue === "image/jpeg" ||
    textValue === "image/webp" ||
    textValue === "image/svg+xml"
  ) {
    return textValue;
  }
  return "";
}

function asHttpsUrl(value: unknown) {
  const raw = text(value, LIMITS.workedWithClientUrl);
  if (!raw) return "";
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:") return "";
    return url.toString();
  } catch {
    return "";
  }
}

function parseWorkedWithClient(value: unknown): WorkedWithClient | null {
  if (!value || typeof value !== "object") return null;
  const item = value as Record<string, unknown>;
  const id = text(item.id, 64);
  const name = text(item.name, LIMITS.workedWithClientName);
  if (!idPattern.test(id) || !name) return null;
  const url = asHttpsUrl(item.url);
  const logoMediaId = isMediaId(item.logoMediaId) ? item.logoMediaId : "";
  const logoContentType = mediaContentType(item.logoContentType);
  return {
    id,
    name,
    ...(url ? { url } : {}),
    ...(logoMediaId ? { logoMediaId } : {}),
    ...(logoContentType ? { logoContentType } : {}),
    ...(item.enabled === false ? { enabled: false } : {}),
  };
}

function parseWorkedWith(value: unknown): WorkedWith {
  if (!value || typeof value !== "object") {
    return { enabled: false, originalLogos: false, label: { en: "", es: "", pt: "" }, clients: [] };
  }
  const item = value as Record<string, unknown>;
  return {
    enabled: item.enabled === true,
    originalLogos: item.originalLogos === true,
    label: localText(item.label, LIMITS.workedWithLabel),
    clients: list(item.clients, parseWorkedWithClient, LIMITS.workedWithClients),
  };
}

function list<T>(value: unknown, parse: (item: unknown) => T | null, max: number): T[] {
  if (!Array.isArray(value)) return [];
  return value.slice(0, max).map(parse).filter((item): item is T => item !== null);
}

export function parseLiveContent(value: unknown): LiveContent {
  if (!value || typeof value !== "object") return emptyLiveContent();
  const item = value as Record<string, unknown>;
  return {
    reviews: list(item.reviews, parseReview, LIMITS.reviews),
    reviewTweaks: parseTweaks(item.reviewTweaks),
    photos: list(item.photos, parsePhoto, LIMITS.photos),
    photoTweaks: parsePhotoTweaks(item.photoTweaks),
    videos: list(item.videos, parseVideo, LIMITS.videos),
    videoTweaks: parseVideoTweaks(item.videoTweaks),
    galleryLayouts: parseGalleryLayouts(item.galleryLayouts),
    workedWith: parseWorkedWith(item.workedWith),
    profile: parseProfileSettings(item.profile),
  };
}

/** The wording for one language. A language left empty falls back to English. */
export function pickText(value: LocalText, locale: Locale) {
  return value[locale]?.trim() || value.en;
}

export function resolveText(value: LocalText): LocalText {
  return { en: value.en, es: pickText(value, "es"), pt: pickText(value, "pt") };
}

export function resolveWorkedWithLabel(value: LocalText): LocalText {
  return {
    en: value.en.trim() || DEFAULT_WORKED_WITH_LABEL.en,
    es: value.es.trim() || value.en.trim() || DEFAULT_WORKED_WITH_LABEL.es,
    pt: value.pt.trim() || value.en.trim() || DEFAULT_WORKED_WITH_LABEL.pt,
  };
}

/** Pin order: newest "first" items lead; the rest keep their place after the older ones. */
export function orderNumber(first: boolean, createdAt: string) {
  const seconds = Math.floor(new Date(createdAt).getTime() / 1000);
  return first ? -seconds : 1_000_000 + seconds;
}

/** A YouTube or Instagram link, read into what the site needs to play it. */
export function parseVideoUrl(raw: string):
  | { platform: "youtube"; url: string; youtubeId: string }
  | { platform: "instagram"; url: string; embedUrl: string }
  | null {
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    return null;
  }
  if (url.protocol !== "https:") return null;
  const host = url.hostname.replace(/^www\./, "").replace(/^m\./, "");

  if (host === "youtube.com" || host === "youtube-nocookie.com" || host === "youtu.be") {
    let id = "";
    if (host === "youtu.be") id = url.pathname.split("/")[1] ?? "";
    else if (url.pathname === "/watch") id = url.searchParams.get("v") ?? "";
    else {
      const [, kind, value] = url.pathname.split("/");
      if (kind === "shorts" || kind === "embed" || kind === "live") id = value ?? "";
    }
    if (!/^[A-Za-z0-9_-]{11}$/.test(id)) return null;
    return { platform: "youtube", url: `https://www.youtube.com/watch?v=${id}`, youtubeId: id };
  }

  if (host === "instagram.com") {
    const [, kind, code] = url.pathname.split("/");
    if ((kind !== "reel" && kind !== "p" && kind !== "tv") || !/^[A-Za-z0-9_-]{5,20}$/.test(code ?? "")) {
      return null;
    }
    const base = `https://www.instagram.com/${kind}/${code}/`;
    return { platform: "instagram", url: base, embedUrl: `${base}embed/` };
  }

  return null;
}
