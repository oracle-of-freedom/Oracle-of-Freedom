import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { journalLocaleField, normalizeJournalSlug, slugifyJournalInput } from "./journal-editor";

function typeSlug(text: string) {
  let value = "";
  for (const char of text) value = slugifyJournalInput(value + char);
  return value;
}

test("hyphenated slugs survive typing", () => {
  assert.equal(typeSlug("costa-rica"), "costa-rica");
  assert.equal(typeSlug("boho-elopement-in-portugal"), "boho-elopement-in-portugal");
  assert.equal(slugifyJournalInput("costa-rica"), "costa-rica");
  assert.equal(slugifyJournalInput("costa-"), "costa-");
  assert.equal(normalizeJournalSlug("costa-rica"), "costa-rica");
  assert.equal(normalizeJournalSlug("costa-"), "costa");
});

test("journal fields use En, Es and Pt", () => {
  assert.equal(journalLocaleField("title", "en"), "titleEn");
  assert.equal(journalLocaleField("body", "es"), "bodyEs");
  assert.equal(journalLocaleField("slug", "pt"), "slugPt");
  assert.notEqual(journalLocaleField("title", "en"), "titleEN");
});

test("the journal editor submits those field names and keeps hyphens while typing", () => {
  const source = readFileSync(new URL("../components/admin-content/journal-manager.tsx", import.meta.url), "utf8");
  assert.equal(source.includes("journalLocaleField"), true);
  assert.equal(source.includes("slugifyJournalInput"), true);
  assert.equal(source.includes("locale.toUpperCase"), false);
});
