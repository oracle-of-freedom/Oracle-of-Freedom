"use client";

import { useActionState, useEffect, useMemo, useRef, useState } from "react";
import { deleteJournalPost, saveJournalPost } from "@/app/admin/content/actions";
import { useStudioCopy } from "@/components/studio-lang";
import { Markdown } from "@/components/markdown";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { prepareImage, uploadImage } from "@/lib/client-image";
import { journalLocaleField, normalizeJournalSlug, slugifyJournalInput } from "@/lib/journal-editor";
import type { JournalServiceId, JournalText, JournalStatus } from "@/lib/journal-live";
import type { StorageMode } from "@/lib/pricing";

type JournalEditorPost = {
  id: string;
  builtIn: boolean;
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

const blank: JournalText = { en: "", es: "", pt: "" };
const locales: Array<keyof JournalText> = ["en", "es", "pt"];

function clean(value: string) {
  return value.replace(/[—–]/g, ",");
}

function countLanguages(title: JournalText, body: JournalText) {
  return locales.filter((locale) => title[locale].trim() && body[locale].trim()).length;
}

function Editor({
  post,
  disabled,
  onDone,
}: {
  post?: JournalEditorPost;
  disabled: boolean;
  onDone: () => void;
}) {
  const t = useStudioCopy();
  const [state, action, pending] = useActionState(saveJournalPost, null);
  const [tab, setTab] = useState<keyof JournalText>("en");
  const [title, setTitle] = useState<JournalText>(post?.title ?? blank);
  const [description, setDescription] = useState<JournalText>(post?.description ?? blank);
  const [keywords, setKeywords] = useState<JournalText>(post?.keywords ?? blank);
  const [body, setBody] = useState<JournalText>(post?.body ?? blank);
  const [slugs, setSlugs] = useState<JournalText>(post?.slugs ?? blank);
  const [coverAlt, setCoverAlt] = useState<JournalText>(post?.coverAlt ?? blank);
  const [date, setDate] = useState(post?.date ?? new Date().toISOString().slice(0, 10));
  const [service, setService] = useState<JournalServiceId>(post?.service ?? "portraits");
  const [status, setStatus] = useState<JournalStatus>(post?.status ?? "draft");
  const [coverMediaId, setCoverMediaId] = useState(post?.coverMediaId ?? "");
  const [uploadingCover, setUploadingCover] = useState(false);
  const [inlineAlt, setInlineAlt] = useState("");
  const [uploadingInline, setUploadingInline] = useState(false);
  const bodyRef = useRef<HTMLTextAreaElement | null>(null);

  const localeLabel = tab === "en" ? t.content.journal.english : tab === "es" ? t.content.journal.spanish : t.content.journal.portuguese;
  const descriptionLength = description[tab].length;
  const languageCount = countLanguages(title, body);

  useEffect(() => {
    if (state?.ok) onDone();
  }, [state, onDone]);

  function setTitleValue(locale: keyof JournalText, value: string) {
    const next = clean(value);
    setTitle((current) => ({ ...current, [locale]: next }));
    setSlugs((current) => (current[locale].trim() ? current : { ...current, [locale]: normalizeJournalSlug(next) }));
  }

  function wrapSelection(prefix: string, suffix = prefix) {
    const textarea = bodyRef.current;
    if (!textarea) return;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const current = body[tab];
    const next = `${current.slice(0, start)}${prefix}${current.slice(start, end)}${suffix}${current.slice(end)}`;
    setBody((value) => ({ ...value, [tab]: next }));
  }

  async function uploadCover(file: File | null) {
    if (!file) return;
    setUploadingCover(true);
    try {
      const prepared = await prepareImage(file);
      const upload = await uploadImage(prepared.blob);
      setCoverMediaId(upload.id);
    } finally {
      setUploadingCover(false);
    }
  }

  async function uploadInlinePhoto(file: File | null) {
    if (!file) return;
    setUploadingInline(true);
    try {
      const prepared = await prepareImage(file);
      const upload = await uploadImage(prepared.blob);
      const alt = clean(inlineAlt).trim() || "Photo";
      const markdown = `![${alt}](/api/media/${upload.id})`;
      const current = body[tab];
      setBody((value) => ({ ...value, [tab]: `${current}${current.endsWith("\n") ? "" : "\n\n"}${markdown}\n` }));
      setInlineAlt("");
    } finally {
      setUploadingInline(false);
    }
  }

  return (
    <form action={action} className="space-y-6">
      {post ? <input type="hidden" name="id" value={post.id} /> : null}
      <input type="hidden" name="coverMediaId" value={coverMediaId} />
      {locales.map((locale) => (
        <div key={locale} className="hidden">
          <input type="hidden" name={journalLocaleField("title", locale)} value={title[locale]} />
          <input type="hidden" name={journalLocaleField("description", locale)} value={description[locale]} />
          <input type="hidden" name={journalLocaleField("keywords", locale)} value={keywords[locale]} />
          <input type="hidden" name={journalLocaleField("body", locale)} value={body[locale]} />
          <input type="hidden" name={journalLocaleField("slug", locale)} value={slugs[locale]} />
          <input type="hidden" name={journalLocaleField("coverAlt", locale)} value={coverAlt[locale]} />
        </div>
      ))}

      <div className="flex flex-wrap gap-2">
        {locales.map((locale) => (
          <button
            key={locale}
            type="button"
            onClick={() => setTab(locale)}
            className={tab === locale ? "rounded-full bg-ink px-4 py-2 text-sm text-sand" : "rounded-full border border-ink/15 px-4 py-2 text-sm"}
          >
            {locale === "en" ? t.content.journal.english : locale === "es" ? t.content.journal.spanish : t.content.journal.portuguese}
          </button>
        ))}
      </div>

      <div>
        <Label>{t.content.journal.titleLabel} · {localeLabel}</Label>
        <Input value={title[tab]} onChange={(event) => setTitleValue(tab, event.target.value)} required={tab === "en"} />
      </div>

      <div>
        <Label>{t.content.journal.descriptionLabel} · {localeLabel}</Label>
        <Textarea
          value={description[tab]}
          onChange={(event) => setDescription((value) => ({ ...value, [tab]: clean(event.target.value) }))}
          className="min-h-24"
        />
        <p className="mt-2 text-sm text-ink/60">
          {t.content.journal.charCount(descriptionLength)}. {t.content.journal.maxHint}
        </p>
      </div>

      <div>
        <Label>{t.content.journal.keywordsLabel} · {localeLabel}</Label>
        <Input value={keywords[tab]} onChange={(event) => setKeywords((value) => ({ ...value, [tab]: clean(event.target.value) }))} />
      </div>

      <div>
        <Label>{t.content.journal.slugLabel} · {localeLabel}</Label>
        <Input
          value={slugs[tab]}
          onChange={(event) => setSlugs((value) => ({ ...value, [tab]: slugifyJournalInput(event.target.value) }))}
          onBlur={() => setSlugs((value) => ({ ...value, [tab]: normalizeJournalSlug(value[tab]) }))}
        />
      </div>

      <div>
        <Label>{t.content.journal.bodyLabel} · {localeLabel}</Label>
        <div className="mb-2 flex flex-wrap gap-2">
          <button type="button" className="rounded-full border border-ink/15 px-3 py-1 text-xs" onClick={() => wrapSelection("## ")}>
            H2
          </button>
          <button type="button" className="rounded-full border border-ink/15 px-3 py-1 text-xs" onClick={() => wrapSelection("**")}>
            Bold
          </button>
          <button type="button" className="rounded-full border border-ink/15 px-3 py-1 text-xs" onClick={() => wrapSelection("*")}>
            Italic
          </button>
          <button type="button" className="rounded-full border border-ink/15 px-3 py-1 text-xs" onClick={() => wrapSelection("- ", "")}>
            List
          </button>
          <button type="button" className="rounded-full border border-ink/15 px-3 py-1 text-xs" onClick={() => wrapSelection("[label](", ")")}>
            Link
          </button>
        </div>
        <Textarea
          ref={bodyRef}
          value={body[tab]}
          onChange={(event) => setBody((value) => ({ ...value, [tab]: clean(event.target.value) }))}
          className="min-h-56"
          required={tab === "en"}
        />
        <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center">
          <Input value={inlineAlt} onChange={(event) => setInlineAlt(event.target.value)} placeholder="Alt text for inline photo" />
          <label className="inline-flex min-h-11 cursor-pointer items-center rounded-full border border-ink/15 px-4 text-sm">
            {uploadingInline ? "Uploading..." : "Upload inline photo"}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              onChange={(event) => {
                const file = event.currentTarget.files?.[0] ?? null;
                void uploadInlinePhoto(file);
                event.currentTarget.value = "";
              }}
            />
          </label>
        </div>
      </div>

      <div>
        <Label>{t.content.journal.coverLabel}</Label>
        <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center">
          <label className="inline-flex min-h-11 cursor-pointer items-center rounded-full border border-ink/15 px-4 text-sm">
            {uploadingCover ? "Uploading..." : coverMediaId ? "Replace cover photo" : "Upload cover photo"}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              onChange={(event) => {
                const file = event.currentTarget.files?.[0] ?? null;
                void uploadCover(file);
                event.currentTarget.value = "";
              }}
            />
          </label>
          {coverMediaId ? (
            <button type="button" className="text-sm underline underline-offset-4" onClick={() => setCoverMediaId("")}>
              Remove
            </button>
          ) : null}
        </div>
        <p className="mt-2 text-sm text-ink/60">{coverMediaId ? "Cover photo uploaded." : "No cover photo yet."}</p>
      </div>

      <div>
        <Label>{t.content.journal.coverAltLabel} · {localeLabel}</Label>
        <Input value={coverAlt[tab]} onChange={(event) => setCoverAlt((value) => ({ ...value, [tab]: clean(event.target.value) }))} />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <Label>{t.content.journal.dateLabel}</Label>
          <Input type="date" name="date" value={date} onChange={(event) => setDate(event.target.value)} />
        </div>
        <div>
          <Label>{t.content.journal.serviceLabel}</Label>
          <select
            name="service"
            value={service}
            onChange={(event) => setService(event.target.value as JournalServiceId)}
            className="h-12 w-full rounded-2xl border border-ink/15 bg-white/70 px-4 text-base"
          >
            <option value="portraits">Portraits</option>
            <option value="elopements">Boho elopements</option>
            <option value="retreats">Retreats and gatherings</option>
            <option value="festivals">Festivals and artists</option>
            <option value="places">Places</option>
            <option value="experiences">Experiences</option>
          </select>
        </div>
      </div>

      <div>
        <Label>{t.content.journal.statusLabel}</Label>
        <select
          name="status"
          value={status}
          onChange={(event) => setStatus(event.target.value as JournalStatus)}
          className="h-12 w-full rounded-2xl border border-ink/15 bg-white/70 px-4 text-base"
        >
          <option value="draft">{t.content.journal.draft}</option>
          <option value="published">{t.content.journal.published}</option>
        </select>
      </div>

      <div className="rounded-3xl bg-clay/40 p-5">
        <p className="text-xs tracking-[0.16em] text-ember uppercase">{t.content.journal.preview}</p>
        <h3 className="mt-2 font-serif text-3xl">{title[tab] || "..."}</h3>
        <p className="mt-3 text-sm text-ink/75">{description[tab]}</p>
        <div className="mt-4">
          <Markdown text={body[tab] || ""} />
        </div>
      </div>

      <p className="text-sm text-ink/60">{t.content.journal.languagesFilled}: {languageCount}</p>
      {state?.error ? (
        <p className="rounded-2xl bg-clay px-4 py-3 text-sm text-terracotta-ink" role="alert">
          {state.error}
        </p>
      ) : null}
      {state?.ok ? <p className="rounded-2xl bg-moss/15 px-4 py-3 text-sm text-moss">{t.content.journal.saved}</p> : null}
      <Button type="submit" disabled={pending || disabled} className="w-full sm:w-auto">
        {pending ? t.content.saving : t.content.journal.save}
      </Button>
    </form>
  );
}

export function JournalManager({
  posts,
  mode,
}: {
  posts: JournalEditorPost[];
  mode: StorageMode;
}) {
  const t = useStudioCopy();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newKey, setNewKey] = useState(0);
  const disabled = mode === "readonly";
  const editingPost = useMemo(() => posts.find((post) => post.id === editingId), [editingId, posts]);

  return (
    <div className="space-y-10">
      {disabled ? <p className="rounded-2xl bg-clay px-4 py-3 text-sm">{t.content.readonly}</p> : null}
      <section className="rounded-3xl bg-white p-4 shadow-sm md:p-6">
        <h2 className="font-serif text-2xl md:text-3xl">{t.content.journal.new}</h2>
        <div className="mt-6">
          <Editor
            key={newKey}
            disabled={disabled}
            onDone={() => {
              setNewKey((value) => value + 1);
            }}
          />
        </div>
      </section>

      <section>
        <h2 className="font-serif text-2xl md:text-3xl">{t.content.journal.list}</h2>
        {posts.length === 0 ? <p className="mt-4 text-ink/70">{t.content.journal.noPosts}</p> : null}
        <ul className="mt-4 space-y-4">
          {posts.map((post) => {
            const languageCount = countLanguages(post.title, post.body);
            return (
              <li key={post.id} className="rounded-3xl bg-white p-4 shadow-sm md:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="font-serif text-2xl">{post.title.en || post.title.es || post.title.pt || "Untitled"}</h3>
                    <p className="mt-1 text-sm text-ink/65">{post.date}</p>
                    <div className="mt-2 flex flex-wrap gap-2 text-xs">
                      {post.builtIn ? <span className="rounded-full border border-ink/15 px-3 py-1">{t.content.journal.builtIn}</span> : null}
                      <span className="rounded-full bg-clay/70 px-3 py-1">{post.status === "published" ? t.content.journal.published : t.content.journal.draft}</span>
                      <span className="rounded-full bg-clay/70 px-3 py-1">{t.content.journal.languagesFilled}: {languageCount}</span>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button type="button" variant="outline" size="sm" disabled={disabled || post.builtIn} onClick={() => setEditingId(post.id)}>
                      {t.content.edit}
                    </Button>
                    {post.builtIn ? null : (
                      <form
                        action={async (formData) => {
                          if (!window.confirm(t.content.journal.confirmDelete)) return;
                          await deleteJournalPost(formData);
                        }}
                      >
                        <input type="hidden" name="id" value={post.id} />
                        <Button type="submit" variant="outline" size="sm" disabled={disabled}>
                          {t.content.delete}
                        </Button>
                      </form>
                    )}
                  </div>
                </div>
                {editingPost?.id === post.id ? (
                  <div className="mt-6 border-t border-ink/10 pt-6">
                    <Editor post={editingPost} disabled={disabled || post.builtIn} onDone={() => setEditingId(null)} />
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
