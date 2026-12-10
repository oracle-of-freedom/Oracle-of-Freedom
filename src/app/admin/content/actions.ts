"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath, revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import type { ActionState } from "@/app/admin/actions";
import { isAdmin } from "@/lib/admin-auth";
import {
  DEFAULT_GALLERY_LAYOUT,
  GALLERY_COLUMNS,
  GALLERY_GAPS,
  GALLERY_LAYOUT_PAGE_IDS,
  GALLERY_MOBILE_VISIBLE,
  GALLERY_STYLES,
  LIMITS,
  FILM_SECTION_IDS,
  PHOTO_PAGE_IDS,
  PHOTO_SERVICE_IDS,
  PORTFOLIO_TAB_IDS,
  REVIEW_PAGE_IDS,
  VIDEO_PAGE_IDS,
  isMediaId,
  parseVideoUrl,
  writeFilmCredit,
  type GalleryColumns,
  type GalleryGap,
  type GalleryLayoutPageId,
  type GalleryMobileVisible,
  type GalleryStyle,
  type LiveContent,
  type LocalText,
  type WorkedWithClient,
} from "@/lib/live-content";
import { normalizePhotoCredit } from "@/lib/photo-credit";
import { readLiveContent, writeLiveContent } from "@/lib/live-content-store";
import { DEFAULT_FILM_PAGES, bundledFilms, bundledReviews, builtInPlacement, editableBundledPhotos } from "@/lib/live-public";
import { deleteMedia, saveMedia } from "@/lib/media-store";
import {
  JOURNAL_SERVICE_PATHS,
  JOURNAL_TEXT_LIMITS,
  hasSlugConflict,
  mergedJournalPosts,
  stripDashPunctuation,
  type JournalServiceId,
  type JournalText,
} from "@/lib/journal-live";
import { readLiveJournal, writeLiveJournal } from "@/lib/journal-live-store";
import { PROFILE_LIMITS, parseProfileSettings, type ProfileSettings } from "@/lib/profile";
import { studioCopy } from "@/lib/studio-copy";
import { studioLang } from "@/lib/studio-locale.server";

async function guard() {
  if (!(await isAdmin())) redirect("/admin/login");
}

function refresh() {
  revalidateTag("live-content", "max");
  revalidateTag("journal-posts", "max");
  revalidatePath("/", "layout");
  revalidatePath("/admin/content", "layout");
  revalidatePath("/admin/content/journal", "page");
  revalidatePath("/journal", "layout");
}

function field(formData: FormData, name: string, max: number) {
  return stripDashPunctuation(String(formData.get(name) || "")).slice(0, max);
}

function localField(formData: FormData, prefix: string, max: number): LocalText {
  return {
    en: field(formData, `${prefix}En`, max),
    es: field(formData, `${prefix}Es`, max),
    pt: field(formData, `${prefix}Pt`, max),
  };
}

function journalLocalField(formData: FormData, prefix: string, max: number): JournalText {
  return {
    en: field(formData, `${prefix}En`, max),
    es: field(formData, `${prefix}Es`, max),
    pt: field(formData, `${prefix}Pt`, max),
  };
}

function picked(formData: FormData, name: string, allowed: readonly string[]) {
  const values = formData.getAll(name).map(String);
  return allowed.filter((id) => values.includes(id));
}

/** Pages, and the portfolio sections that apply only when the portfolio page is ticked. */
function filmPlacement(formData: FormData) {
  const pages = picked(formData, "pages", VIDEO_PAGE_IDS);
  const tabs = pages.includes("portfolio") ? picked(formData, "tabs", FILM_SECTION_IDS) : [];
  return { pages, tabs };
}

function checked(formData: FormData, name: string) {
  return formData.get(name) === "on";
}

function creditField(formData: FormData) {
  const serviceRaw = String(formData.get("creditService") || "").trim();
  return normalizePhotoCredit({
    location: field(formData, "creditLocation", LIMITS.location),
    client: field(formData, "creditClient", LIMITS.client),
    service: (PHOTO_SERVICE_IDS as readonly string[]).includes(serviceRaw) ? serviceRaw : "",
  });
}

type Update = (content: LiveContent) => string | null | void;

/** Read what is saved, change it, and save it again. A string result is an error to show. */
async function change(update: Update): Promise<ActionState> {
  const t = studioCopy(await studioLang());
  try {
    const content = await readLiveContent();
    const problem = update(content);
    if (problem) return { error: problem };
    await writeLiveContent(content);
    refresh();
    return { ok: true };
  } catch (error) {
    console.error("[content] save failed", error);
    return { error: error instanceof Error && error.message ? error.message : t.content.errors.save };
  }
}

export async function saveReview(_state: ActionState, formData: FormData): Promise<ActionState> {
  await guard();
  const t = studioCopy(await studioLang());
  const id = field(formData, "id", 64);
  const bundled = formData.get("bundled") === "1";
  const pages = picked(formData, "pages", REVIEW_PAGE_IDS);
  const hidden = checked(formData, "hidden");
  const name = field(formData, "name", LIMITS.name);
  const service = localField(formData, "service", LIMITS.service);
  const first = checked(formData, "first");

  if (!hidden && pages.length === 0) return { error: t.content.errors.pages };

  if (bundled) {
    if (!bundledReviews().some((item) => item.id === id)) return { error: t.content.errors.missing };
    return change((content) => {
      content.reviewTweaks[id] = { name, service, pages, ...(hidden ? { hidden: true } : {}) };
    });
  }

  const quote = localField(formData, "quote", LIMITS.quote);
  if (!quote.en) return { error: t.content.errors.quote };

  return change((content) => {
    const existing = id ? content.reviews.find((item) => item.id === id) : undefined;
    if (id && !existing) return t.content.errors.missing;
    if (existing) {
      Object.assign(existing, { quote, name, service, pages, first, hidden });
      return;
    }
    if (content.reviews.length >= LIMITS.reviews) return t.content.errors.full;
    content.reviews.push({
      id: randomUUID(),
      createdAt: new Date().toISOString(),
      quote,
      name,
      service,
      pages,
      first,
      hidden,
    });
  });
}

export async function deleteReview(formData: FormData) {
  await guard();
  const id = field(formData, "id", 64);
  await change((content) => {
    content.reviews = content.reviews.filter((item) => item.id !== id);
  });
}

type UploadedPhoto = { id: string; width: number; height: number; blur: string };

function readUploads(raw: string): UploadedPhoto[] {
  try {
    const list: unknown = JSON.parse(raw);
    if (!Array.isArray(list)) return [];
    return list
      .map((item): UploadedPhoto | null => {
        if (!item || typeof item !== "object") return null;
        const row = item as Record<string, unknown>;
        const width = Number(row.width);
        const height = Number(row.height);
        if (!isMediaId(row.id) || !Number.isInteger(width) || !Number.isInteger(height)) return null;
        if (width < 1 || height < 1 || width > 12000 || height > 12000) return null;
        const blur = typeof row.blur === "string" && row.blur.startsWith("data:image/") && row.blur.length < 3000 ? row.blur : "";
        return { id: row.id, width, height, blur };
      })
      .filter((item): item is UploadedPhoto => item !== null)
      .slice(0, 40);
  } catch {
    return [];
  }
}

export async function addPhotos(_state: ActionState, formData: FormData): Promise<ActionState> {
  await guard();
  const t = studioCopy(await studioLang());
  const uploads = readUploads(String(formData.get("photos") || ""));
  if (uploads.length === 0) return { error: t.content.errors.photos };
  const pages = picked(formData, "pages", PHOTO_PAGE_IDS);
  if (pages.length === 0) return { error: t.content.errors.pages };
  const tabs = picked(formData, "tabs", PORTFOLIO_TAB_IDS);
  const alt = localField(formData, "alt", LIMITS.alt);
  const credit = creditField(formData);
  const first = formData.get("position") === "first";

  return change((content) => {
    if (content.photos.length + uploads.length > LIMITS.photos) return t.content.errors.full;
    const now = Date.now();
    uploads.forEach((upload, index) => {
      content.photos.push({
        id: randomUUID(),
        // A second apart keeps a batch in the order it was chosen.
        createdAt: new Date(now + (first ? uploads.length - index : index) * 1000).toISOString(),
        mediaId: upload.id,
        width: upload.width,
        height: upload.height,
        blur: upload.blur,
        pages,
        tabs,
        first,
        alt,
        credit,
      });
    });
  });
}

export async function savePhoto(_state: ActionState, formData: FormData): Promise<ActionState> {
  await guard();
  const t = studioCopy(await studioLang());
  const id = field(formData, "id", 64);
  const pages = picked(formData, "pages", PHOTO_PAGE_IDS);
  const hidden = checked(formData, "hidden");
  if (pages.length === 0 && !hidden) return { error: t.content.errors.pages };
  const tabs = pages.includes("portfolio") ? picked(formData, "tabs", PORTFOLIO_TAB_IDS) : [];
  const alt = localField(formData, "alt", LIMITS.alt);
  const credit = creditField(formData);
  const first = formData.get("position") === "first";

  if (formData.get("bundled") === "1") {
    if (!editableBundledPhotos().some((image) => image.id === id)) return { error: t.content.errors.missing };
    return change((content) => {
      content.photoTweaks[id] = { pages, tabs, alt, hidden, first, credit };
    });
  }

  return change((content) => {
    const photo = content.photos.find((item) => item.id === id);
    if (!photo) return t.content.errors.missing;
    Object.assign(photo, { pages, tabs, alt, first, credit });
  });
}

/** Save only the optional portfolio caption fields, for quick list editing. */
export async function savePhotoCredit(_state: ActionState, formData: FormData): Promise<ActionState> {
  await guard();
  const t = studioCopy(await studioLang());
  const id = field(formData, "id", 64);
  const credit = creditField(formData);

  if (formData.get("bundled") === "1") {
    const image = editableBundledPhotos().find((item) => item.id === id);
    if (!image) return { error: t.content.errors.missing };
    const built = builtInPlacement(image);
    return change((content) => {
      const previous = content.photoTweaks[id];
      content.photoTweaks[id] = {
        pages: previous?.pages ?? built.pages,
        tabs: previous?.tabs ?? built.tabs,
        alt: previous?.alt ?? { en: "", es: "", pt: "" },
        hidden: previous?.hidden === true,
        first: previous?.first === true,
        credit,
      };
    });
  }

  return change((content) => {
    const photo = content.photos.find((item) => item.id === id);
    if (!photo) return t.content.errors.missing;
    photo.credit = credit;
  });
}

/** Put a photo that ships with the site back to where it was built to go. */
export async function resetPhoto(formData: FormData) {
  await guard();
  const id = field(formData, "id", 64);
  await change((content) => {
    delete content.photoTweaks[id];
  });
}

export async function deletePhoto(formData: FormData) {
  await guard();
  const id = field(formData, "id", 64);
  let mediaId = "";
  await change((content) => {
    mediaId = content.photos.find((item) => item.id === id)?.mediaId ?? "";
    content.photos = content.photos.filter((item) => item.id !== id);
  });
  if (mediaId) await deleteMedia(mediaId).catch(() => undefined);
}

/** The cover YouTube already has for a video, kept as our own picture. */
async function youtubeCover(youtubeId: string) {
  for (const name of ["maxresdefault", "mqdefault"]) {
    try {
      const response = await fetch(`https://i.ytimg.com/vi/${youtubeId}/${name}.jpg`, {
        signal: AbortSignal.timeout(8000),
      });
      if (!response.ok) continue;
      const bytes = Buffer.from(await response.arrayBuffer());
      if (bytes.length > 8 * 1024 * 1024) continue;
      const { compressPhoto } = await import("@/lib/media-compress");
      const photo = await compressPhoto(bytes);
      const id = randomUUID();
      await saveMedia(id, photo.bytes, photo.contentType);
      return { id, width: photo.width, height: photo.height };
    } catch {
      continue;
    }
  }
  return null;
}

/** Save only the optional portfolio caption fields for one film. */
export async function saveVideoCredit(_state: ActionState, formData: FormData): Promise<ActionState> {
  await guard();
  const t = studioCopy(await studioLang());
  const id = field(formData, "id", 64);
  const credit = creditField(formData);
  const bundled = formData.get("bundled") === "1";
  if (bundled && !bundledFilms().some((item) => item.id === id)) return { error: t.content.errors.missing };

  return change((content) => {
    const saved = writeFilmCredit(content, id, credit, { bundled, defaultPages: DEFAULT_FILM_PAGES });
    if (!saved) return t.content.errors.missing;
  });
}

export async function saveVideo(_state: ActionState, formData: FormData): Promise<ActionState> {
  await guard();
  const t = studioCopy(await studioLang());
  const id = field(formData, "id", 64);
  const credit = creditField(formData);

  if (formData.get("bundled") === "1") {
    if (!bundledFilms().some((item) => item.id === id)) return { error: t.content.errors.missing };
    const placed = filmPlacement(formData);
    const hide = checked(formData, "hidden");
    if (placed.pages.length === 0 && !hide) return { error: t.content.errors.pages };
    if (placed.pages.includes("portfolio") && placed.tabs.length === 0 && !hide) {
      return { error: t.content.errors.sections };
    }
    const filmCaption = localField(formData, "caption", LIMITS.caption);
    const pinned = formData.get("position") === "first";
    return change((content) => {
      content.videoTweaks[id] = {
        pages: placed.pages,
        tabs: placed.tabs,
        caption: filmCaption,
        hidden: hide,
        first: pinned,
        credit,
      };
    });
  }

  const { pages, tabs } = filmPlacement(formData);
  if (pages.length === 0) return { error: t.content.errors.pages };
  if (pages.includes("portfolio") && tabs.length === 0) return { error: t.content.errors.sections };
  const caption = localField(formData, "caption", LIMITS.caption);
  const first = formData.get("position") === "first";
  const source = field(formData, "source", 20) === "file" ? "file" : "link";

  const uploadedId = field(formData, "posterId", 64);
  const uploaded = isMediaId(uploadedId)
    ? {
        id: uploadedId,
        width: Number(formData.get("posterWidth")) || 1280,
        height: Number(formData.get("posterHeight")) || 720,
      }
    : null;
  const videoMediaId = field(formData, "videoMediaId", 64);

  const current = await readLiveContent().catch(() => null);
  const existing = id ? current?.videos.find((item) => item.id === id) : undefined;
  if (id && !existing) return { error: t.content.errors.missing };

  let poster = uploaded;
  if (!poster && existing) {
    poster = { id: existing.posterMediaId, width: existing.posterWidth, height: existing.posterHeight };
  }
  let ownCover = false;
  let replacedVideo = "";

  if (source === "file") {
    const fileId = isMediaId(videoMediaId)
      ? videoMediaId
      : existing?.platform === "file" && existing.videoMediaId
        ? existing.videoMediaId
        : "";
    if (!fileId) return { error: t.content.errors.videoFile };
    if (!poster) return { error: t.content.errors.poster };
    const cover = poster;
    let oldPoster = "";
    let oldVideo = "";
    const result = await change((content) => {
      const found = existing ? content.videos.find((item) => item.id === existing.id) : undefined;
      if (existing && !found) return t.content.errors.missing;
      const base = {
        platform: "file" as const,
        url: `/api/media/${fileId}`,
        videoMediaId: fileId,
        posterMediaId: cover.id,
        posterWidth: cover.width,
        posterHeight: cover.height,
        caption,
        credit,
        pages,
        tabs,
        first,
      };
      if (found) {
        if (found.posterMediaId !== cover.id) oldPoster = found.posterMediaId;
        if (found.videoMediaId && found.videoMediaId !== fileId) oldVideo = found.videoMediaId;
        delete found.youtubeId;
        delete found.embedUrl;
        Object.assign(found, base);
        return;
      }
      if (content.videos.length >= LIMITS.videos) return t.content.errors.full;
      content.videos.push({ id: randomUUID(), createdAt: new Date().toISOString(), ...base });
    });
    if (result?.error && uploaded) await deleteMedia(cover.id).catch(() => undefined);
    if (oldPoster) await deleteMedia(oldPoster).catch(() => undefined);
    if (oldVideo) await deleteMedia(oldVideo).catch(() => undefined);
    return result;
  }

  const parsed = parseVideoUrl(field(formData, "url", 500));
  if (!parsed) return { error: t.content.errors.link };
  if (!poster && parsed.platform === "youtube") {
    poster = await youtubeCover(parsed.youtubeId);
    ownCover = true;
    if (!poster) return { error: t.content.errors.posterFetch };
  }
  if (!poster) return { error: t.content.errors.poster };
  const cover = poster;

  let replaced = "";
  const result = await change((content) => {
    const found = existing ? content.videos.find((item) => item.id === existing.id) : undefined;
    if (existing && !found) return t.content.errors.missing;
    const base = {
      platform: parsed.platform,
      url: parsed.url,
      ...(parsed.platform === "youtube" ? { youtubeId: parsed.youtubeId } : { embedUrl: parsed.embedUrl }),
      posterMediaId: cover.id,
      posterWidth: cover.width,
      posterHeight: cover.height,
      caption,
      credit,
      pages,
      tabs,
      first,
    } as const;
    if (found) {
      if (found.posterMediaId !== cover.id) replaced = found.posterMediaId;
      const previousVideo = found.videoMediaId;
      delete found.videoMediaId;
      Object.assign(found, base);
      if (parsed.platform === "youtube") delete found.embedUrl;
      else delete found.youtubeId;
      if (previousVideo) replacedVideo = previousVideo;
      return;
    }
    if (content.videos.length >= LIMITS.videos) return t.content.errors.full;
    content.videos.push({ id: randomUUID(), createdAt: new Date().toISOString(), ...base });
  });
  if (result?.error && (uploaded || ownCover)) await deleteMedia(cover.id).catch(() => undefined);
  if (replaced) await deleteMedia(replaced).catch(() => undefined);
  if (replacedVideo) await deleteMedia(replacedVideo).catch(() => undefined);
  return result;
}

/** Put a film that ships with the site back to where it was built to go. */
export async function resetVideo(formData: FormData) {
  await guard();
  const id = field(formData, "id", 64);
  await change((content) => {
    delete content.videoTweaks[id];
  });
}

export async function deleteVideo(formData: FormData) {
  await guard();
  const id = field(formData, "id", 64);
  let posterId = "";
  let videoId = "";
  await change((content) => {
    const found = content.videos.find((item) => item.id === id);
    posterId = found?.posterMediaId ?? "";
    videoId = found?.videoMediaId ?? "";
    content.videos = content.videos.filter((item) => item.id !== id);
  });
  if (posterId) await deleteMedia(posterId).catch(() => undefined);
  if (videoId) await deleteMedia(videoId).catch(() => undefined);
}

export async function saveGalleryLayout(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await guard();
  const t = studioCopy(await studioLang());
  const page = field(formData, "page", 40) as GalleryLayoutPageId;
  if (!(GALLERY_LAYOUT_PAGE_IDS as readonly string[]).includes(page)) {
    return { error: t.content.errors.save };
  }
  const style = field(formData, "style", 20) as GalleryStyle;
  const columns = Number(field(formData, "columns", 2)) as GalleryColumns;
  const gap = field(formData, "gap", 20) as GalleryGap;
  const mobileVisible = Number(field(formData, "mobileVisible", 2)) as GalleryMobileVisible;
  if (
    !GALLERY_STYLES.includes(style) ||
    !GALLERY_COLUMNS.includes(columns) ||
    !GALLERY_GAPS.includes(gap) ||
    !GALLERY_MOBILE_VISIBLE.includes(mobileVisible)
  ) {
    return { error: t.content.errors.save };
  }
  return change((content) => {
    if (!content.galleryLayouts) content.galleryLayouts = {};
    const layout = { style, columns, gap, mobileVisible };
    if (
      layout.style === DEFAULT_GALLERY_LAYOUT.style &&
      layout.columns === DEFAULT_GALLERY_LAYOUT.columns &&
      layout.gap === DEFAULT_GALLERY_LAYOUT.gap &&
      layout.mobileVisible === DEFAULT_GALLERY_LAYOUT.mobileVisible
    ) {
      delete content.galleryLayouts[page];
      return;
    }
    content.galleryLayouts[page] = layout;
  });
}

export async function resetGalleryLayout(formData: FormData) {
  await guard();
  const page = field(formData, "page", 40) as GalleryLayoutPageId;
  if (!(GALLERY_LAYOUT_PAGE_IDS as readonly string[]).includes(page)) return;
  await change((content) => {
    if (!content.galleryLayouts) content.galleryLayouts = {};
    delete content.galleryLayouts[page];
  });
}

type WorkedWithRowInput = {
  id: string;
  name: string;
  url?: string;
  logoMediaId?: string;
  logoContentType?: string;
  enabled?: boolean;
};

function parseWorkedWithRows(raw: string): { rows: WorkedWithRowInput[]; error?: "save" | "url" } {
  try {
    const list = JSON.parse(raw) as unknown;
    if (!Array.isArray(list)) return { rows: [], error: "save" };
    const rows: WorkedWithRowInput[] = [];
    for (const item of list) {
      if (!item || typeof item !== "object") continue;
      const row = item as Record<string, unknown>;
      const id = String(row.id || "").trim().slice(0, 64);
      const name = String(row.name || "").trim().slice(0, LIMITS.workedWithClientName);
      const urlRaw = String(row.url || "").trim().slice(0, LIMITS.workedWithClientUrl);
      let url = "";
      if (urlRaw) {
        try {
          const parsed = new URL(urlRaw);
          if (parsed.protocol !== "https:") return { rows: [], error: "url" };
          url = parsed.toString();
        } catch {
          return { rows: [], error: "url" };
        }
      }
      const logoMediaId = isMediaId(row.logoMediaId) ? row.logoMediaId : "";
      const logoContentType = String(row.logoContentType || "").trim().toLowerCase();
      const logoTypeOk =
        !logoContentType ||
        logoContentType === "image/png" ||
        logoContentType === "image/jpeg" ||
        logoContentType === "image/webp" ||
        logoContentType === "image/svg+xml";
      if (!name || !/^[A-Za-z0-9-]{8,64}$/.test(id) || !logoTypeOk) return { rows: [], error: "save" };
      rows.push({
        id,
        name,
        ...(url ? { url } : {}),
        ...(logoMediaId ? { logoMediaId } : {}),
        ...(logoContentType ? { logoContentType } : {}),
        ...(row.enabled === false ? { enabled: false } : {}),
      });
    }
    return { rows: rows.slice(0, LIMITS.workedWithClients) };
  } catch {
    return { rows: [], error: "save" };
  }
}

export async function saveWorkedWith(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await guard();
  const t = studioCopy(await studioLang());
  const enabled = checked(formData, "enabled");
  const originalLogos = checked(formData, "originalLogos");
  const label = localField(formData, "label", LIMITS.workedWithLabel);
  const parsedRows = parseWorkedWithRows(String(formData.get("clients") || ""));
  if (parsedRows.error === "url") return { error: t.content.errors.url };
  if (parsedRows.error === "save") return { error: t.content.errors.save };
  const rows = parsedRows.rows;

  let deleted: string[] = [];
  const result = await change((content) => {
    const before = new Set(
      content.workedWith.clients
        .map((client) => client.logoMediaId)
        .filter((value): value is string => Boolean(value)),
    );
    const nextClients: WorkedWithClient[] = rows.map((row) => ({
      id: row.id,
      name: row.name,
      ...(row.url ? { url: row.url } : {}),
      ...(row.logoMediaId ? { logoMediaId: row.logoMediaId } : {}),
      ...(row.logoContentType ? { logoContentType: row.logoContentType } : {}),
      ...(row.enabled === false ? { enabled: false } : {}),
    }));
    const kept = new Set(
      nextClients
        .map((client) => client.logoMediaId)
        .filter((value): value is string => Boolean(value)),
    );
    deleted = [...before].filter((id) => !kept.has(id));
    content.workedWith = {
      enabled,
      originalLogos,
      label,
      clients: nextClients,
    };
  });
  if (result?.error) return result;
  await Promise.all(deleted.map((id) => deleteMedia(id).catch(() => undefined)));
  return result;
}

function parseProfilePayload(raw: string): ProfileSettings | null {
  try {
    return parseProfileSettings(JSON.parse(raw) as unknown);
  } catch {
    return null;
  }
}

export async function saveProfile(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await guard();
  const t = studioCopy(await studioLang());
  const parsed = parseProfilePayload(String(formData.get("profile") || ""));
  if (!parsed) return { error: t.content.errors.save };
  if (parsed.photoIds.length > 0 && parsed.photoIds.length < PROFILE_LIMITS.photosMin) {
    return { error: t.content.profile.photosCount };
  }
  return change((content) => {
    content.profile = parsed;
  });
}

function serviceFromForm(formData: FormData): JournalServiceId {
  const value = String(formData.get("service") || "");
  if (value in JOURNAL_SERVICE_PATHS) return value as JournalServiceId;
  return "portraits";
}

function slugify(value: string) {
  const cleaned = stripDashPunctuation(value)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, JOURNAL_TEXT_LIMITS.slug);
  return cleaned || "post";
}

function localeSlugSet(formData: FormData): JournalText {
  const title = journalLocalField(formData, "title", JOURNAL_TEXT_LIMITS.title);
  const fromForm = journalLocalField(formData, "slug", JOURNAL_TEXT_LIMITS.slug);
  return {
    en: fromForm.en || slugify(title.en),
    es: fromForm.es || (title.es ? slugify(title.es) : ""),
    pt: fromForm.pt || (title.pt ? slugify(title.pt) : ""),
  };
}

function hasText(value: string) {
  return Boolean(value.trim());
}

function languagesFilled(title: JournalText, body: JournalText) {
  return (["en", "es", "pt"] as const).filter((locale) => hasText(title[locale]) && hasText(body[locale]));
}

export async function saveJournalPost(_state: ActionState, formData: FormData): Promise<ActionState> {
  await guard();
  const t = studioCopy(await studioLang());
  const id = field(formData, "id", 80);
  const title = journalLocalField(formData, "title", JOURNAL_TEXT_LIMITS.title);
  const description = journalLocalField(formData, "description", JOURNAL_TEXT_LIMITS.description);
  const keywords = journalLocalField(formData, "keywords", JOURNAL_TEXT_LIMITS.keywords);
  const body = journalLocalField(formData, "body", JOURNAL_TEXT_LIMITS.body);
  const slugs = localeSlugSet(formData);
  const coverAlt = journalLocalField(formData, "coverAlt", JOURNAL_TEXT_LIMITS.alt);
  const coverMediaId = field(formData, "coverMediaId", 64);
  const date = field(formData, "date", 10) || new Date().toISOString().slice(0, 10);
  const status = formData.get("status") === "draft" ? "draft" : "published";
  const service = serviceFromForm(formData);

  if (!title.en || !body.en || !description.en || !slugs.en) {
    return { error: t.content.errors.save };
  }

  const locales = languagesFilled(title, body);
  for (const locale of locales) {
    if (!slugs[locale]) return { error: t.content.errors.save };
  }

  try {
    const current = await readLiveJournal();
    const all = mergedJournalPosts(current);
    if (hasSlugConflict(all, id || undefined, slugs)) return { error: "Slug already in use." };

    const now = new Date().toISOString();
    const existing = current.find((post) => post.id === id);
    if (existing) {
      const previousCover = existing.coverMediaId;
      Object.assign(existing, {
        updatedAt: now,
        date,
        status,
        service,
        slugs,
        title,
        description,
        keywords,
        body,
        coverAlt,
        ...(coverMediaId ? { coverMediaId } : {}),
      });
      if (!coverMediaId) delete existing.coverMediaId;
      await writeLiveJournal(current);
      refresh();
      if (previousCover && previousCover !== coverMediaId) await deleteMedia(previousCover).catch(() => undefined);
      return { ok: true };
    }

    current.push({
      id: randomUUID(),
      createdAt: now,
      updatedAt: now,
      date,
      status,
      service,
      slugs,
      title,
      description,
      keywords,
      body,
      coverAlt,
      ...(coverMediaId ? { coverMediaId } : {}),
    });
    await writeLiveJournal(current);
    refresh();
    return { ok: true };
  } catch (error) {
    console.error("[journal] save failed", error);
    return { error: t.content.errors.save };
  }
}

export async function deleteJournalPost(formData: FormData): Promise<ActionState> {
  await guard();
  const id = field(formData, "id", 80);
  try {
    const current = await readLiveJournal();
    const deleting = current.find((post) => post.id === id);
    if (!deleting) return { ok: true };
    const next = current.filter((post) => post.id !== id);
    await writeLiveJournal(next);
    refresh();
    if (deleting.coverMediaId) await deleteMedia(deleting.coverMediaId).catch(() => undefined);
    return { ok: true };
  } catch (error) {
    console.error("[journal] delete failed", error);
    return { error: "Could not delete the post." };
  }
}
