"use client";

import Image from "next/image";
import { useActionState, useEffect, useState } from "react";
import { deleteVideo, resetVideo, saveVideo, saveVideoCredit } from "@/app/admin/content/actions";
import { CreditFields } from "@/components/admin-content/credit-fields";
import { CheckRow, DeleteForm, Notice, OtherLanguages, PagePicker } from "@/components/admin-content/controls";
import { useStudioCopy, useStudioLang } from "@/components/studio-lang";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { prepareImage, uploadImage, type UploadedImage } from "@/lib/client-image";
import { posterFromVideo, uploadVideo, type UploadedVideo } from "@/lib/client-video";
import {
  FILM_SECTION_IDS,
  LIMITS,
  VIDEO_PAGE_IDS,
  parseVideoUrl,
  type LocalText,
  type PhotoCredit,
} from "@/lib/live-content";
import { emptyPhotoCredit, formatPhotoCreditLine } from "@/lib/photo-credit";
import type { StorageMode } from "@/lib/pricing";

export type AdminVideo = {
  id: string;
  platform: "youtube" | "instagram" | "file";
  url: string;
  videoMediaId?: string;
  /** Where to load the cover picture from. */
  posterSrc: string;
  /** True for a film that ships with the site. Its link and cover cannot be changed or deleted here. */
  bundled: boolean;
  /** True when a film that ships with the site has been changed from the studio. */
  tweaked: boolean;
  hidden: boolean;
  caption: LocalText;
  /** The caption the site uses when none is written here. */
  defaultCaption: string;
  credit: PhotoCredit;
  pages: string[];
  tabs: string[];
  first: boolean;
};

const blank: LocalText = { en: "", es: "", pt: "" };

function VideoForm({
  video,
  disabled,
  onSaved,
  onCancel,
  credit: savedCredit,
}: {
  video?: AdminVideo;
  disabled: boolean;
  onSaved: () => void;
  onCancel?: () => void;
  /** Set on an existing film. The card saves this on its own; the form only keeps it. */
  credit?: PhotoCredit;
}) {
  const t = useStudioCopy();
  const lang = useStudioLang();
  const [state, action, pending] = useActionState(saveVideo, null);
  const [newCredit, setNewCredit] = useState<PhotoCredit>(emptyPhotoCredit());
  const [source, setSource] = useState<"file" | "link">(
    video ? (video.platform === "file" ? "file" : "link") : "file",
  );
  const [url, setUrl] = useState(video?.platform === "file" ? "" : (video?.url ?? ""));
  const [caption, setCaption] = useState<LocalText>(video?.caption ?? blank);
  const [pages, setPages] = useState<string[]>(video?.pages ?? ["portfolio"]);
  const [tabs, setTabs] = useState<string[]>(video?.tabs ?? ["film"]);
  const [poster, setPoster] = useState<UploadedImage | null>(null);
  const [film, setFilm] = useState<UploadedVideo | null>(
    video?.platform === "file" && video.videoMediaId
      ? { id: video.videoMediaId, contentType: "video/mp4" }
      : null,
  );
  const [preview, setPreview] = useState("");
  const [busy, setBusy] = useState(false);
  const [coverError, setCoverError] = useState(false);
  const [filmError, setFilmError] = useState(false);
  const [hidden, setHidden] = useState(video?.hidden ?? false);
  const locked = video?.bundled === true;
  const known = parseVideoUrl(url);
  const shownCover = preview || (video ? video.posterSrc : "");
  const canSave =
    locked ||
    (source === "file" ? Boolean(film && (poster || video?.posterSrc)) : Boolean(known));

  useEffect(() => {
    if (state?.ok) onSaved();
    // onSaved only changes parent state; run once per saved result.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  async function chooseCover(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    setCoverError(false);
    try {
      const prepared = await prepareImage(file);
      setPreview(URL.createObjectURL(prepared.blob));
      setPoster(await uploadImage(prepared.blob));
    } catch {
      setCoverError(true);
    } finally {
      setBusy(false);
    }
  }

  async function chooseFilm(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    setFilmError(false);
    setCoverError(false);
    try {
      const still = await posterFromVideo(file);
      const prepared = await prepareImage(new File([still], "poster.jpg", { type: "image/jpeg" }));
      setPreview(URL.createObjectURL(prepared.blob));
      const [cover, uploaded] = await Promise.all([uploadImage(prepared.blob), uploadVideo(file)]);
      setPoster(cover);
      setFilm(uploaded);
    } catch {
      setFilmError(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form action={action} className="space-y-6">
      {video ? <input type="hidden" name="id" value={video.id} /> : null}
      {locked ? <input type="hidden" name="bundled" value="1" /> : null}
      {locked ? <p className="text-sm text-ink/70">{t.content.videos.siteNote}</p> : null}
      {poster ? (
        <>
          <input type="hidden" name="posterId" value={poster.id} />
          <input type="hidden" name="posterWidth" value={poster.width} />
          <input type="hidden" name="posterHeight" value={poster.height} />
        </>
      ) : null}
      {film ? <input type="hidden" name="videoMediaId" value={film.id} /> : null}
      {!locked ? <input type="hidden" name="source" value={source} /> : null}

      {locked ? null : (
        <fieldset className="grid gap-3">
          <legend className="text-sm font-medium">{t.content.videos.source}</legend>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="radio"
              name="sourceChoice"
              checked={source === "file"}
              onChange={() => setSource("file")}
            />
            {t.content.videos.sourceFile}
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="radio"
              name="sourceChoice"
              checked={source === "link"}
              onChange={() => setSource("link")}
            />
            {t.content.videos.sourceLink}
          </label>
        </fieldset>
      )}

      {locked ? null : source === "file" ? (
        <div>
          <p className="text-sm font-medium">{t.content.videos.file}</p>
          <p className="mt-1 text-sm text-ink/60">{t.content.videos.fileHelp}</p>
          <label
            className={`mt-3 inline-flex min-h-12 cursor-pointer items-center rounded-full border border-ink/20 px-5 text-base ${
              disabled || busy ? "pointer-events-none opacity-50" : ""
            }`}
          >
            {busy
              ? t.content.videos.fileUploading
              : film
                ? t.content.videos.fileChange
                : t.content.videos.fileChoose}
            <input
              type="file"
              accept="video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov"
              className="sr-only"
              disabled={disabled || busy}
              onChange={(event) => {
                const input = event.currentTarget;
                void chooseFilm(input.files?.[0]).finally(() => {
                  input.value = "";
                });
              }}
            />
          </label>
          {film && !busy ? (
            <p className="mt-2 text-sm text-moss" role="status">
              {t.content.videos.fileReady}
            </p>
          ) : null}
          {filmError ? (
            <p className="mt-2 text-sm text-terracotta-ink" role="alert">
              {t.content.errors.videoUpload}
            </p>
          ) : null}
        </div>
      ) : (
      <div>
        <Label htmlFor={`video-url-${video?.id ?? "new"}`}>{t.content.videos.link}</Label>
        <Input
          id={`video-url-${video?.id ?? "new"}`}
          name="url"
          type="url"
          inputMode="url"
          required={source === "link"}
          maxLength={500}
          value={url}
          placeholder="https://www.youtube.com/watch?v=…"
          onChange={(event) => setUrl(event.target.value)}
        />
        <p className="mt-2 text-sm text-ink/60">{t.content.videos.linkHelp}</p>
        {url && !known ? (
          <p className="mt-2 text-sm text-terracotta-ink" role="alert">
            {t.content.errors.link}
          </p>
        ) : null}
      </div>
      )}

      <div>
        <Label htmlFor={`video-caption-${video?.id ?? "new"}`}>{t.content.videos.caption}</Label>
        <Input
          id={`video-caption-${video?.id ?? "new"}`}
          name="captionEn"
          maxLength={LIMITS.caption}
          value={caption.en}
          placeholder={locked ? video?.defaultCaption : "Festival aftermovie"}
          onChange={(event) => setCaption({ ...caption, en: event.target.value })}
        />
        <p className="mt-2 text-sm text-ink/60">{t.content.videos.captionHelp}</p>
        <div className="mt-3">
          <OtherLanguages
            prefix="caption"
            label={t.content.otherLanguages}
            value={caption}
            onChange={setCaption}
            max={LIMITS.caption}
          />
        </div>
      </div>

      {locked ? null : (
      <div>
        <p className="text-sm font-medium">{t.content.videos.poster}</p>
        <p className="mt-1 text-sm text-ink/60">{t.content.videos.posterHelp}</p>
        <div className="mt-3 flex items-center gap-4">
          {shownCover ? (
            <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-clay/60">
              <Image src={shownCover} alt="" fill unoptimized sizes="96px" className="object-cover" />
            </div>
          ) : null}
          <label
            className={`inline-flex min-h-12 cursor-pointer items-center rounded-full border border-ink/20 px-5 text-base ${
              disabled || busy ? "pointer-events-none opacity-50" : ""
            }`}
          >
            {busy ? t.content.saving : shownCover ? t.content.videos.posterChange : t.content.videos.posterChoose}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              disabled={disabled || busy}
              onChange={(event) => {
                const input = event.currentTarget;
                void chooseCover(input.files?.[0]).finally(() => {
                  input.value = "";
                });
              }}
            />
          </label>
        </div>
        {coverError ? (
          <p className="mt-2 text-sm text-terracotta-ink" role="alert">
            {t.content.photos.failed("")}
          </p>
        ) : null}
      </div>
      )}

      <PagePicker
        name="pages"
        ids={VIDEO_PAGE_IDS}
        labels={t.content.pages}
        value={pages}
        onChange={setPages}
        legend={t.content.videos.pages}
        help={t.content.videos.pagesHelp}
      />

      {pages.includes("portfolio") ? (
        <PagePicker
          name="tabs"
          ids={FILM_SECTION_IDS}
          labels={{ ...t.content.tabs, film: t.content.videos.sectionFilm }}
          value={tabs}
          onChange={setTabs}
          legend={t.content.videos.sections}
          help={t.content.videos.sectionsHelp}
        />
      ) : null}

      <div>
        <Label htmlFor={`video-position-${video?.id ?? "new"}`}>{t.content.position}</Label>
        <select
          id={`video-position-${video?.id ?? "new"}`}
          name="position"
          defaultValue={video?.first ? "first" : "last"}
          className="h-12 w-full rounded-2xl border border-ink/15 bg-white/70 px-4 text-base"
        >
          <option value="last">{t.content.positionLast}</option>
          <option value="first">{t.content.positionFirst}</option>
        </select>
      </div>

      {locked ? (
        <CheckRow name="hidden" label={t.content.videos.hide} checked={hidden} onChange={setHidden} />
      ) : null}

      {savedCredit ? (
        <>
          <input type="hidden" name="creditLocation" value={savedCredit.location} />
          <input type="hidden" name="creditClient" value={savedCredit.client} />
          <input type="hidden" name="creditService" value={savedCredit.service} />
        </>
      ) : (
        <CreditFields
          credit={newCredit}
          setCredit={setNewCredit}
          idPrefix="new-film-credit"
          lang={lang}
          copy={t.content.videos}
        />
      )}

      <Notice state={state?.error ? state : null} saved="" />
      <div className="flex flex-col gap-3 sm:flex-row">
        <Button
          type="submit"
          disabled={pending || disabled || busy || !canSave}
          className="w-full sm:w-auto"
        >
          {pending ? t.content.saving : video ? t.content.videos.save : t.content.videos.add}
        </Button>
        {onCancel ? (
          <Button type="button" variant="outline" className="w-full sm:w-auto" onClick={onCancel}>
            {t.content.close}
          </Button>
        ) : null}
      </div>
    </form>
  );
}

function FilmCard({
  video,
  disabled,
  onEdit,
}: {
  video: AdminVideo;
  disabled: boolean;
  onEdit: () => void;
}) {
  const t = useStudioCopy();
  const lang = useStudioLang();
  const [editing, setEditing] = useState(false);
  const [creditRevision, setCreditRevision] = useState(0);
  const [creditState, creditAction, creditPending] = useActionState(
    async (previous: { ok?: boolean; error?: string } | null, formData: FormData) => {
      const result = await saveVideoCredit(previous, formData);
      // The browser clears the service menu after a save. Remount it once that is done.
      if (result?.ok) requestAnimationFrame(() => setCreditRevision((value) => value + 1));
      return result;
    },
    null,
  );
  const [credit, setCredit] = useState<PhotoCredit>(video.credit ?? emptyPhotoCredit());
  const creditLine = formatPhotoCreditLine(credit, lang === "es" ? "es" : "en");

  return (
    <li className="rounded-3xl bg-white p-4 shadow-sm md:p-6">
      {editing ? (
        <>
          <h3 className="mb-5 font-serif text-xl">{t.content.videos.editTitle}</h3>
          <VideoForm
            video={video}
            disabled={disabled}
            credit={credit}
            onSaved={() => setEditing(false)}
            onCancel={() => setEditing(false)}
          />
        </>
      ) : (
        <>
          <div className="flex gap-3">
            <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-clay/60">
              <Image
                src={video.posterSrc}
                alt=""
                fill
                unoptimized={!video.bundled}
                sizes="96px"
                className={`object-cover ${video.hidden ? "opacity-40" : ""}`}
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-medium break-words">{video.caption.en || video.defaultCaption || video.url}</p>
              {creditLine ? <p className="mt-1 line-clamp-2 text-xs text-ink/55">{creditLine}</p> : null}
              {video.platform === "file" ? (
                <p className="mt-1 text-sm text-ink/60">{t.content.videos.sourceFile}</p>
              ) : (
                <a
                  href={video.url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-1 block truncate text-sm text-ink/60 underline underline-offset-4"
                >
                  {video.platform === "youtube" ? "YouTube" : "Instagram"} · {video.url}
                </a>
              )}
              <div className="mt-3 flex flex-wrap gap-1.5 text-xs">
                {video.hidden ? (
                  <span className="rounded-full bg-ink px-3 py-1 text-sand">{t.content.hidden}</span>
                ) : video.pages.length === 0 ? (
                  <span className="rounded-full bg-clay px-3 py-1">{t.content.noPages}</span>
                ) : (
                  <>
                    {video.pages.map((page) => (
                      <span key={`page-${page}`} className="rounded-full bg-clay/70 px-3 py-1">
                        {t.content.pages[page] ?? page}
                      </span>
                    ))}
                    {video.pages.includes("portfolio")
                      ? video.tabs.map((tab) => (
                          <span key={`section-${tab}`} className="rounded-full bg-sand px-3 py-1 ring-1 ring-ink/10">
                            {(tab === "film" ? t.content.videos.sectionFilm : t.content.tabs[tab]) ?? tab}
                          </span>
                        ))
                      : null}
                  </>
                )}
                {video.bundled ? (
                  <span className="rounded-full border border-ink/15 px-3 py-1 text-ink/60">
                    {t.content.videos.fromSite}
                  </span>
                ) : null}
                {video.tweaked ? (
                  <span className="rounded-full border border-terracotta/40 px-3 py-1 text-terracotta-ink">
                    {t.content.videos.changed}
                  </span>
                ) : null}
              </div>
            </div>
          </div>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <Button
              type="button"
              variant="outline"
              className="min-h-11 w-full sm:w-auto"
              disabled={disabled}
              onClick={() => {
                onEdit();
                setEditing(true);
              }}
            >
              {t.content.edit}
            </Button>
            {video.bundled ? (
              video.tweaked ? (
                <form action={resetVideo}>
                  <input type="hidden" name="id" value={video.id} />
                  <Button type="submit" variant="outline" disabled={disabled} className="min-h-11 w-full sm:w-auto">
                    {t.content.videos.reset}
                  </Button>
                </form>
              ) : null
            ) : (
              <DeleteForm action={deleteVideo} id={video.id} />
            )}
          </div>
        </>
      )}

      <form action={creditAction} className="mt-4 space-y-3 border-t border-ink/10 pt-4">
        <input type="hidden" name="id" value={video.id} />
        {video.bundled ? <input type="hidden" name="bundled" value="1" /> : null}
        <CreditFields
          credit={credit}
          setCredit={setCredit}
          idPrefix={`${video.id}-credit`}
          lang={lang}
          copy={t.content.videos}
          revision={creditRevision}
        />
        <Notice state={creditState} saved={t.content.videos.creditSaved} />
        <Button type="submit" variant="outline" disabled={creditPending || disabled} className="w-full sm:w-auto">
          {creditPending ? t.content.saving : t.content.videos.creditSave}
        </Button>
      </form>
    </li>
  );
}

export function VideosManager({ videos, mode }: { videos: AdminVideo[]; mode: StorageMode }) {
  const t = useStudioCopy();
  const [formKey, setFormKey] = useState(0);
  const [note, setNote] = useState(false);
  const disabled = mode === "readonly";
  const [filter, setFilter] = useState("all");
  const sectionLabels: Record<string, string> = { ...t.content.tabs, film: t.content.videos.sectionFilm };
  const shown = videos.filter((video) => {
    if (filter === "all") return true;
    if (filter === "mine") return !video.bundled;
    if (filter === "site") return video.bundled;
    if (filter === "hidden") return video.hidden;
    if (filter.startsWith("page:")) return !video.hidden && video.pages.includes(filter.slice(5));
    if (filter.startsWith("section:")) {
      const section = filter.slice(8);
      return !video.hidden && video.pages.includes("portfolio") && video.tabs.includes(section);
    }
    return false;
  });

  return (
    <div className="space-y-10">
      {disabled ? <p className="rounded-2xl bg-clay px-4 py-3 text-sm">{t.content.readonly}</p> : null}

      <section className="rounded-3xl bg-white p-4 shadow-sm md:p-6">
        <h2 className="font-serif text-2xl md:text-3xl">{t.content.videos.addTitle}</h2>
        {note ? (
          <p className="mt-4 rounded-2xl bg-moss/15 px-4 py-3 text-sm text-moss" role="status">
            {t.content.videos.saved}
          </p>
        ) : null}
        <div className="mt-5">
          <VideoForm
            key={formKey}
            disabled={disabled}
            onSaved={() => {
              setNote(true);
              setFormKey((key) => key + 1);
            }}
          />
        </div>
      </section>

      <section>
        <h2 className="font-serif text-2xl md:text-3xl">{t.content.videos.listTitle}</h2>
        <div className="mt-4">
          <Label htmlFor="film-filter">{t.content.videos.filterLabel}</Label>
          <select
            id="film-filter"
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            className="h-12 w-full rounded-2xl border border-ink/15 bg-white/70 px-4 text-base"
          >
            <option value="all">{t.content.videos.filterAll}</option>
            <option value="mine">{t.content.videos.filterMine}</option>
            <option value="site">{t.content.videos.filterSite}</option>
            <option value="hidden">{t.content.videos.filterHidden}</option>
            <optgroup label={t.content.videos.pages}>
              {VIDEO_PAGE_IDS.map((page) => (
                <option key={page} value={`page:${page}`}>
                  {t.content.pages[page] ?? page}
                </option>
              ))}
            </optgroup>
            <optgroup label={t.content.videos.sections}>
              {FILM_SECTION_IDS.map((section) => (
                <option key={section} value={`section:${section}`}>
                  {sectionLabels[section] ?? section}
                </option>
              ))}
            </optgroup>
          </select>
        </div>
        {shown.length === 0 ? <p className="mt-4 text-ink/70">{t.content.videos.empty}</p> : null}
        <ul className="mt-4 space-y-4">
          {shown.map((video) => (
            <FilmCard key={video.id} video={video} disabled={disabled} onEdit={() => setNote(false)} />
          ))}
        </ul>
      </section>
    </div>
  );
}
