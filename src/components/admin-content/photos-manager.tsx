"use client";

import Image from "next/image";
import { useActionState, useRef, useState } from "react";
import { addPhotos, deletePhoto, resetPhoto, savePhoto, savePhotoCredit } from "@/app/admin/content/actions";
import { CheckRow, DeleteForm, Notice, OtherLanguages, PagePicker } from "@/components/admin-content/controls";
import { useStudioCopy, useStudioLang } from "@/components/studio-lang";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { prepareImage, uploadImage, type UploadedImage } from "@/lib/client-image";
import {
  LIMITS,
  PHOTO_PAGE_IDS,
  PHOTO_SERVICE_IDS,
  PORTFOLIO_TAB_IDS,
  type LocalText,
  type PhotoCredit,
} from "@/lib/live-content";
import {
  emptyPhotoCredit,
  formatPhotoCreditLine,
  PHOTO_SERVICE_STUDIO_LABELS,
  type PhotoServiceId,
} from "@/lib/photo-credit";
import type { StorageMode } from "@/lib/pricing";

export type AdminPhoto = {
  id: string;
  /** Where to load the picture from. */
  src: string;
  /** True for a photo that ships with the site. The picture cannot be changed or deleted here. */
  bundled: boolean;
  /** True when a photo that ships with the site has been moved from the studio. */
  tweaked: boolean;
  hidden: boolean;
  pages: string[];
  tabs: string[];
  first: boolean;
  alt: LocalText;
  /** The description the site uses when none is written here. */
  defaultAlt: string;
  credit: PhotoCredit;
};

type Staged = {
  key: string;
  name: string;
  preview: string;
  status: "working" | "done" | "error";
  upload?: UploadedImage;
  blur?: string;
};

const blank: LocalText = { en: "", es: "", pt: "" };

function Placement({
  pages,
  setPages,
  tabs,
  setTabs,
}: {
  pages: string[];
  setPages: (next: string[]) => void;
  tabs: string[];
  setTabs: (next: string[]) => void;
}) {
  const t = useStudioCopy();
  return (
    <>
      <PagePicker
        name="pages"
        ids={PHOTO_PAGE_IDS}
        labels={t.content.pages}
        value={pages}
        onChange={setPages}
        legend={t.content.photos.pages}
        help={t.content.photos.pagesHelp}
      />
      {pages.includes("portfolio") ? (
        <PagePicker
          name="tabs"
          ids={PORTFOLIO_TAB_IDS}
          labels={t.content.tabs}
          value={tabs}
          onChange={setTabs}
          legend={t.content.photos.tabs}
          help={t.content.photos.tabsHelp}
        />
      ) : null}
    </>
  );
}

function CreditFields({
  credit,
  setCredit,
  idPrefix,
  lang,
}: {
  credit: PhotoCredit;
  setCredit: (next: PhotoCredit) => void;
  idPrefix: string;
  lang: "en" | "es";
}) {
  const t = useStudioCopy();
  const preview = formatPhotoCreditLine(credit, lang === "es" ? "es" : "en");
  const serviceLabels = PHOTO_SERVICE_STUDIO_LABELS[lang];

  return (
    <div className="space-y-4 rounded-2xl bg-clay/40 p-4">
      <div>
        <p className="text-sm font-medium">{t.content.photos.creditTitle}</p>
        <p className="mt-1 text-sm text-ink/60">{t.content.photos.creditHelp}</p>
      </div>
      <div>
        <Label htmlFor={`${idPrefix}-location`}>{t.content.photos.creditLocation}</Label>
        <Input
          id={`${idPrefix}-location`}
          name="creditLocation"
          maxLength={LIMITS.location}
          value={credit.location}
          onChange={(event) => setCredit({ ...credit, location: event.target.value })}
        />
        <p className="mt-1 text-xs text-ink/55">{t.content.photos.creditLocationHelp}</p>
      </div>
      <div>
        <Label htmlFor={`${idPrefix}-client`}>{t.content.photos.creditClient}</Label>
        <Input
          id={`${idPrefix}-client`}
          name="creditClient"
          maxLength={LIMITS.client}
          value={credit.client}
          onChange={(event) => setCredit({ ...credit, client: event.target.value })}
        />
        <p className="mt-1 text-xs text-ink/55">{t.content.photos.creditClientHelp}</p>
      </div>
      <div>
        <Label htmlFor={`${idPrefix}-service`}>{t.content.photos.creditService}</Label>
        <select
          id={`${idPrefix}-service`}
          name="creditService"
          value={credit.service}
          onChange={(event) =>
            setCredit({
              ...credit,
              service: (PHOTO_SERVICE_IDS as readonly string[]).includes(event.target.value)
                ? (event.target.value as PhotoServiceId)
                : "",
            })
          }
          className="h-12 w-full rounded-2xl border border-ink/15 bg-white/70 px-4 text-base"
        >
          <option value="">{t.content.photos.creditServiceNone}</option>
          {PHOTO_SERVICE_IDS.map((id) => (
            <option key={id} value={id}>
              {serviceLabels[id]}
            </option>
          ))}
        </select>
      </div>
      <div>
        <p className="text-xs tracking-[0.18em] text-ink/50 uppercase">{t.content.photos.creditPreview}</p>
        <p className="mt-1 text-sm text-ink/70">{preview || t.content.photos.creditPreviewEmpty}</p>
      </div>
    </div>
  );
}

function Details({
  alt,
  setAlt,
  first,
  idPrefix,
  placeholder,
}: {
  alt: LocalText;
  setAlt: (next: LocalText) => void;
  first: boolean;
  idPrefix: string;
  placeholder?: string;
}) {
  const t = useStudioCopy();
  return (
    <>
      <div>
        <Label htmlFor={`${idPrefix}-alt`}>{t.content.photos.alt}</Label>
        <Input
          id={`${idPrefix}-alt`}
          name="altEn"
          maxLength={LIMITS.alt}
          value={alt.en}
          placeholder={placeholder}
          onChange={(event) => setAlt({ ...alt, en: event.target.value })}
        />
        <p className="mt-2 text-sm text-ink/60">{t.content.photos.altHelp}</p>
        <div className="mt-3">
          <OtherLanguages
            prefix="alt"
            label={t.content.otherLanguages}
            value={alt}
            onChange={setAlt}
            max={LIMITS.alt}
          />
        </div>
      </div>
      <div>
        <Label htmlFor={`${idPrefix}-position`}>{t.content.position}</Label>
        <select
          id={`${idPrefix}-position`}
          name="position"
          defaultValue={first ? "first" : "last"}
          className="h-12 w-full rounded-2xl border border-ink/15 bg-white/70 px-4 text-base"
        >
          <option value="last">{t.content.positionLast}</option>
          <option value="first">{t.content.positionFirst}</option>
        </select>
        <p className="mt-2 text-sm text-ink/60">{t.content.photos.positionHelp}</p>
      </div>
    </>
  );
}

function Uploader({ disabled }: { disabled: boolean }) {
  const t = useStudioCopy();
  const lang = useStudioLang();
  const [staged, setStaged] = useState<Staged[]>([]);
  const [pages, setPages] = useState<string[]>(["portfolio"]);
  const [tabs, setTabs] = useState<string[]>([]);
  const [alt, setAlt] = useState<LocalText>(blank);
  const [credit, setCredit] = useState<PhotoCredit>(emptyPhotoCredit());
  const [added, setAdded] = useState(0);
  const [formKey, setFormKey] = useState(0);
  const [state, action, pending] = useActionState(
    async (previous: Awaited<ReturnType<typeof addPhotos>> | null, formData: FormData) => {
      const result = await addPhotos(previous, formData);
      if (result?.ok) {
        // The photos are saved, so clear the form for the next batch.
        let count = 0;
        try {
          count = (JSON.parse(String(formData.get("photos") ?? "[]")) as unknown[]).length;
        } catch {
          count = 0;
        }
        setAdded(count);
        setStaged([]);
        setAlt(blank);
        setCredit(emptyPhotoCredit());
        setFormKey((key) => key + 1);
      }
      return result;
    },
    null,
  );
  const counter = useRef(0);
  const working = staged.filter((item) => item.status === "working").length;
  const done = staged.filter((item) => item.status === "done" && item.upload);

  async function choose(files: FileList | null) {
    if (!files || files.length === 0) return;
    setAdded(0);
    const list = Array.from(files).slice(0, 40);
    const entries = list.map((file) => ({ file, key: `${Date.now()}-${counter.current++}` }));
    setStaged((current) => [
      ...current,
      ...entries.map(({ file, key }) => ({ key, name: file.name, preview: "", status: "working" as const })),
    ]);
    for (const { file, key } of entries) {
      try {
        const prepared = await prepareImage(file);
        const preview = URL.createObjectURL(prepared.blob);
        setStaged((current) => current.map((item) => (item.key === key ? { ...item, preview } : item)));
        const upload = await uploadImage(prepared.blob);
        setStaged((current) =>
          current.map((item) =>
            item.key === key ? { ...item, status: "done", upload, blur: prepared.blur } : item,
          ),
        );
      } catch {
        setStaged((current) => current.map((item) => (item.key === key ? { ...item, status: "error" } : item)));
      }
    }
  }

  function remove(key: string) {
    setStaged((current) => {
      const gone = current.find((item) => item.key === key);
      if (gone?.preview) URL.revokeObjectURL(gone.preview);
      return current.filter((item) => item.key !== key);
    });
  }

  const payload = JSON.stringify(
    done.map((item) => ({ id: item.upload!.id, width: item.upload!.width, height: item.upload!.height, blur: item.blur })),
  );

  return (
    <section className="rounded-3xl bg-white p-4 shadow-sm md:p-6">
      <h2 className="font-serif text-2xl md:text-3xl">{t.content.photos.addTitle}</h2>

      <label
        className={`mt-5 flex min-h-14 w-full cursor-pointer items-center justify-center rounded-full bg-terracotta px-6 font-medium text-white sm:inline-flex sm:w-auto ${
          disabled ? "pointer-events-none opacity-50" : ""
        }`}
      >
        {t.content.photos.choose}
        <input
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp"
          className="sr-only"
          disabled={disabled}
          onChange={(event) => {
            const input = event.currentTarget;
            void choose(input.files).finally(() => {
              input.value = "";
            });
          }}
        />
      </label>
      <p className="mt-2 text-sm text-ink/60">{t.content.photos.chooseHelp}</p>

      {staged.length > 0 ? (
        <div className="mt-5">
          <p className="text-sm font-medium" aria-live="polite">
            {working > 0
              ? t.content.photos.preparing(staged.length - working, staged.length)
              : t.content.photos.ready(done.length)}
          </p>
          <ul className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6">
            {staged.map((item) => (
              <li key={item.key} className="relative aspect-square overflow-hidden rounded-2xl bg-clay/60">
                {item.preview ? (
                  <Image src={item.preview} alt="" fill unoptimized sizes="120px" className="object-cover" />
                ) : null}
                {item.status === "working" ? (
                  <span className="absolute inset-0 flex items-center justify-center bg-white/50 text-xs">…</span>
                ) : null}
                {item.status === "error" ? (
                  <span className="absolute inset-0 flex items-center justify-center bg-clay/90 p-1 text-center text-xs text-terracotta-ink">
                    {t.content.photos.failed(item.name)}
                  </span>
                ) : null}
                <button
                  type="button"
                  onClick={() => remove(item.key)}
                  aria-label={t.content.photos.remove}
                  className="absolute top-1 right-1 flex h-8 w-8 items-center justify-center rounded-full bg-sand text-sm"
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {added > 0 ? (
        <p className="mt-5 rounded-2xl bg-moss/15 px-4 py-3 text-sm text-moss" role="status">
          {t.content.photos.added(added)}
        </p>
      ) : null}

      {staged.length > 0 ? (
        <form key={formKey} action={action} className="mt-6 space-y-6">
          <input type="hidden" name="photos" value={payload} />
          <Placement pages={pages} setPages={setPages} tabs={tabs} setTabs={setTabs} />
          <Details alt={alt} setAlt={setAlt} first={false} idPrefix="new-photo" />
          <CreditFields credit={credit} setCredit={setCredit} idPrefix="new-photo-credit" lang={lang} />
          <Notice state={state?.error ? state : null} saved="" />
          <Button type="submit" disabled={pending || disabled || working > 0 || done.length === 0} className="w-full sm:w-auto">
            {pending ? t.content.saving : t.content.photos.add}
          </Button>
        </form>
      ) : null}
    </section>
  );
}

function PhotoCard({ photo, disabled }: { photo: AdminPhoto; disabled: boolean }) {
  const t = useStudioCopy();
  const lang = useStudioLang();
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState(savePhoto, null);
  const [creditState, creditAction, creditPending] = useActionState(savePhotoCredit, null);
  const [pages, setPages] = useState(photo.pages);
  const [tabs, setTabs] = useState(photo.tabs);
  const [alt, setAlt] = useState<LocalText>(photo.alt);
  const [credit, setCredit] = useState<PhotoCredit>(photo.credit ?? emptyPhotoCredit());
  const [hidden, setHidden] = useState(photo.hidden);
  const description = photo.alt.en || photo.defaultAlt;
  const creditLine = formatPhotoCreditLine(credit, lang === "es" ? "es" : "en");

  return (
    <li className="rounded-3xl bg-white p-3 shadow-sm md:p-4">
      <div className="flex gap-3">
        <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-clay/60">
          <Image
            src={photo.src}
            alt={description}
            fill
            unoptimized={!photo.bundled}
            sizes="96px"
            className={`object-cover ${photo.hidden ? "opacity-40" : ""}`}
          />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap gap-1.5 text-xs">
            {photo.hidden ? (
              <span className="rounded-full bg-ink px-3 py-1 text-sand">{t.content.hidden}</span>
            ) : photo.pages.length === 0 ? (
              <span className="rounded-full bg-clay px-3 py-1">{t.content.noPages}</span>
            ) : (
              photo.pages.map((page) => (
                <span key={page} className="rounded-full bg-clay/70 px-3 py-1">
                  {t.content.pages[page] ?? page}
                </span>
              ))
            )}
            {photo.bundled ? (
              <span className="rounded-full border border-ink/15 px-3 py-1 text-ink/60">
                {t.content.photos.fromSite}
              </span>
            ) : null}
            {photo.tweaked ? (
              <span className="rounded-full border border-terracotta/40 px-3 py-1 text-terracotta-ink">
                {t.content.photos.changed}
              </span>
            ) : null}
          </div>
          {description ? <p className="mt-2 line-clamp-2 text-sm text-ink/70">{description}</p> : null}
          {creditLine ? <p className="mt-1 line-clamp-2 text-xs text-ink/55">{creditLine}</p> : null}
          <div className="mt-3 flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="min-h-11"
              disabled={disabled}
              onClick={() => setOpen((value) => !value)}
            >
              {open ? t.content.close : t.content.edit}
            </Button>
          </div>
        </div>
      </div>

      <form action={creditAction} className="mt-4 space-y-3 border-t border-ink/10 pt-4">
        <input type="hidden" name="id" value={photo.id} />
        {photo.bundled ? <input type="hidden" name="bundled" value="1" /> : null}
        <CreditFields credit={credit} setCredit={setCredit} idPrefix={`${photo.id}-credit`} lang={lang} />
        <Notice state={creditState} saved={t.content.photos.creditSaved} />
        <Button type="submit" variant="outline" disabled={creditPending || disabled} className="w-full sm:w-auto">
          {creditPending ? t.content.saving : t.content.photos.creditSave}
        </Button>
      </form>

      {open ? (
        <div className="mt-5 space-y-6 border-t border-ink/10 pt-5">
          <form action={action} className="space-y-6">
            <input type="hidden" name="id" value={photo.id} />
            {photo.bundled ? <input type="hidden" name="bundled" value="1" /> : null}
            {photo.bundled ? <p className="text-sm text-ink/70">{t.content.photos.siteNote}</p> : null}
            <Placement pages={pages} setPages={setPages} tabs={tabs} setTabs={setTabs} />
            <Details
              alt={alt}
              setAlt={setAlt}
              first={photo.first}
              idPrefix={photo.id}
              placeholder={photo.bundled ? photo.defaultAlt : undefined}
            />
            <input type="hidden" name="creditLocation" value={credit.location} />
            <input type="hidden" name="creditClient" value={credit.client} />
            <input type="hidden" name="creditService" value={credit.service} />
            {photo.bundled ? (
              <CheckRow name="hidden" label={t.content.photos.hide} checked={hidden} onChange={setHidden} />
            ) : null}
            <Notice state={state} saved={t.content.photos.saved} />
            <Button type="submit" disabled={pending || disabled} className="w-full sm:w-auto">
              {pending ? t.content.saving : t.content.photos.save}
            </Button>
          </form>
          {photo.bundled ? (
            photo.tweaked ? (
              <form action={resetPhoto}>
                <input type="hidden" name="id" value={photo.id} />
                <Button type="submit" variant="outline" disabled={disabled} className="w-full sm:w-auto">
                  {t.content.photos.reset}
                </Button>
              </form>
            ) : null
          ) : (
            <DeleteForm action={deletePhoto} id={photo.id} />
          )}
        </div>
      ) : null}
    </li>
  );
}

export function PhotosManager({ photos, mode }: { photos: AdminPhoto[]; mode: StorageMode }) {
  const t = useStudioCopy();
  const disabled = mode === "readonly";
  const [filter, setFilter] = useState("all");
  const shown = photos.filter((photo) => {
    if (filter === "all") return true;
    if (filter === "mine") return !photo.bundled;
    if (filter === "site") return photo.bundled;
    if (filter === "hidden") return photo.hidden;
    return !photo.hidden && photo.pages.includes(filter);
  });
  return (
    <div className="space-y-10">
      {disabled ? <p className="rounded-2xl bg-clay px-4 py-3 text-sm">{t.content.readonly}</p> : null}
      <Uploader disabled={disabled} />
      <section>
        <h2 className="font-serif text-2xl md:text-3xl">{t.content.photos.listTitle}</h2>
        <div className="mt-4">
          <Label htmlFor="photo-filter">{t.content.photos.filterLabel}</Label>
          <select
            id="photo-filter"
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            className="h-12 w-full rounded-2xl border border-ink/15 bg-white/70 px-4 text-base"
          >
            <option value="all">{t.content.photos.filterAll}</option>
            <option value="mine">{t.content.photos.filterMine}</option>
            <option value="site">{t.content.photos.filterSite}</option>
            <option value="hidden">{t.content.photos.filterHidden}</option>
            {PHOTO_PAGE_IDS.map((page) => (
              <option key={page} value={page}>
                {t.content.pages[page] ?? page}
              </option>
            ))}
          </select>
        </div>
        {shown.length === 0 ? <p className="mt-4 text-ink/70">{t.content.photos.empty}</p> : null}
        <ul className="mt-4 space-y-4">
          {shown.map((photo) => (
            <PhotoCard key={`${photo.id}-${photo.tweaked}`} photo={photo} disabled={disabled} />
          ))}
        </ul>
      </section>
    </div>
  );
}
