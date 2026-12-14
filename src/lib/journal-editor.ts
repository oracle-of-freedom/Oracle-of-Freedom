const SUFFIX = { en: "En", es: "Es", pt: "Pt" } as const;

export const JOURNAL_SLUG_LIMIT = 120;

export type JournalEditorLocale = keyof typeof SUFFIX;

/** Form field names the save action reads. `titleEn`, not `titleEN`. */
export function journalLocaleField(prefix: string, locale: JournalEditorLocale) {
  return `${prefix}${SUFFIX[locale]}`;
}

/**
 * Slug text while someone is typing.
 * A trailing hyphen is kept, so "costa-" can become "costa-rica".
 */
export function slugifyJournalInput(value: string) {
  const cleaned = value
    .replace(/[—–]/g, ",")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
  const keepTrailingHyphen = /[^a-z0-9]$/.test(cleaned);
  let slug = cleaned.replace(/[^a-z0-9]+/g, "-").replace(/^-+/, "");
  if (!keepTrailingHyphen) slug = slug.replace(/-+$/, "");
  return slug.slice(0, JOURNAL_SLUG_LIMIT);
}

/** Slug stored on the post: no leading or trailing hyphen. */
export function normalizeJournalSlug(value: string) {
  return slugifyJournalInput(value).replace(/-+$/, "");
}
