import { journalLocaleField, normalizeJournalSlug, type JournalEditorLocale } from "@/lib/journal-editor";
import {
  JOURNAL_SERVICE_PATHS,
  JOURNAL_TEXT_LIMITS,
  stripDashPunctuation,
  type JournalServiceId,
  type JournalText,
} from "@/lib/journal-live";

const LOCALES: JournalEditorLocale[] = ["en", "es", "pt"];

export type JournalEnglishField = "title" | "description" | "body" | "slug";

export type JournalFormProblem =
  | { code: "english"; missing: JournalEnglishField[] }
  | { code: "slug"; locale: JournalEditorLocale };

export type JournalFormDraft = {
  id: string;
  date: string;
  status: "draft" | "published";
  service: JournalServiceId;
  slugs: JournalText;
  title: JournalText;
  description: JournalText;
  keywords: JournalText;
  body: JournalText;
  coverAlt: JournalText;
  coverMediaId: string;
};

function clip(formData: FormData, name: string, max: number) {
  return stripDashPunctuation(String(formData.get(name) || "")).slice(0, max);
}

function localeField(formData: FormData, prefix: string, max: number): JournalText {
  return {
    en: clip(formData, journalLocaleField(prefix, "en"), max),
    es: clip(formData, journalLocaleField(prefix, "es"), max),
    pt: clip(formData, journalLocaleField(prefix, "pt"), max),
  };
}

function slugFromTitle(title: string) {
  return normalizeJournalSlug(title) || "post";
}

function serviceFromForm(formData: FormData): JournalServiceId {
  const value = String(formData.get("service") || "");
  if (value in JOURNAL_SERVICE_PATHS) return value as JournalServiceId;
  return "portraits";
}

export function readJournalForm(
  formData: FormData,
  today = new Date().toISOString().slice(0, 10),
): { draft: JournalFormDraft; problem: JournalFormProblem | null } {
  const title = localeField(formData, "title", JOURNAL_TEXT_LIMITS.title);
  const description = localeField(formData, "description", JOURNAL_TEXT_LIMITS.description);
  const keywords = localeField(formData, "keywords", JOURNAL_TEXT_LIMITS.keywords);
  const body = localeField(formData, "body", JOURNAL_TEXT_LIMITS.body);
  const coverAlt = localeField(formData, "coverAlt", JOURNAL_TEXT_LIMITS.alt);
  const typedSlug = localeField(formData, "slug", JOURNAL_TEXT_LIMITS.slug);
  const slugs: JournalText = {
    en: normalizeJournalSlug(typedSlug.en) || slugFromTitle(title.en),
    es: normalizeJournalSlug(typedSlug.es) || (title.es ? slugFromTitle(title.es) : ""),
    pt: normalizeJournalSlug(typedSlug.pt) || (title.pt ? slugFromTitle(title.pt) : ""),
  };
  const draft: JournalFormDraft = {
    id: clip(formData, "id", 80),
    date: clip(formData, "date", 10) || today,
    status: formData.get("status") === "draft" ? "draft" : "published",
    service: serviceFromForm(formData),
    slugs,
    title,
    description,
    keywords,
    body,
    coverAlt,
    coverMediaId: clip(formData, "coverMediaId", 64),
  };

  const missing: JournalEnglishField[] = [];
  if (!title.en) missing.push("title");
  if (!description.en) missing.push("description");
  if (!body.en) missing.push("body");
  if (!slugs.en) missing.push("slug");
  if (missing.length > 0) return { draft, problem: { code: "english", missing } };

  for (const locale of LOCALES) {
    if (title[locale].trim() && body[locale].trim() && !slugs[locale]) {
      return { draft, problem: { code: "slug", locale } };
    }
  }

  return { draft, problem: null };
}
