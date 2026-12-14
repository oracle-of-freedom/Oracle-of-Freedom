import assert from "node:assert/strict";
import test from "node:test";
import { readJournalForm } from "./journal-form";
import { parseLiveJournal } from "./journal-live";
import { studioCopy } from "./studio-copy";

const englishDescription = "A short guide to the morning light on the Pacific coast.";

function newPostForm() {
  const form = new FormData();
  form.set("titleEn", "Morning light in Nosara");
  form.set("titleEs", "Luz de la mañana en Nosara");
  form.set("titlePt", "");
  form.set("descriptionEn", englishDescription);
  form.set("descriptionEs", "Una descripción corta de la luz de la mañana en la costa.");
  form.set("descriptionPt", "");
  form.set("keywordsEn", "");
  form.set(
    "keywordsEs",
    "luz; costa; retrato; mañana; océano; viaje; sesión; playa; bosque; calma",
  );
  form.set("keywordsPt", "");
  form.set("bodyEn", "## Light\n\n**Bold** and a [link](https://example.com).\n\n- one\n- two");
  form.set("bodyEs", "## Luz\n\nTexto en español con **negrita**.");
  form.set("bodyPt", "");
  form.set("slugEn", "costa-rica");
  form.set("slugEs", "costa-rica-es");
  form.set("slugPt", "");
  form.set("coverAltEn", "");
  form.set("coverAltEs", "");
  form.set("coverAltPt", "");
  form.set("date", "2026-12-14");
  form.set("status", "draft");
  form.set("service", "experiences");
  return form;
}

test("a new post with English and Spanish filled and Portuguese empty succeeds", () => {
  const { draft, problem } = readJournalForm(newPostForm());
  assert.equal(problem, null);
  assert.equal(draft.title.en, "Morning light in Nosara");
  assert.equal(draft.title.es, "Luz de la mañana en Nosara");
  assert.equal(draft.title.pt, "");
  assert.equal(draft.body.pt, "");
  assert.equal(draft.description.pt, "");
  assert.equal(draft.slugs.en, "costa-rica");
  assert.equal(draft.slugs.es, "costa-rica-es");
  assert.equal(draft.slugs.pt, "");
  assert.equal(draft.body.en, "## Light\n\n**Bold** and a [link](https://example.com).\n\n- one\n- two");
  assert.equal(draft.body.es, "## Luz\n\nTexto en español con **negrita**.");
  assert.equal(draft.keywords.es.includes("océano"), true);
  assert.equal(draft.status, "draft");
  assert.equal(draft.service, "experiences");
  assert.equal(draft.date, "2026-12-14");

  const stored = parseLiveJournal([
    {
      id: "11111111-1111-4111-8111-111111111111",
      createdAt: "2026-12-14T12:00:00.000Z",
      updatedAt: "2026-12-14T12:00:00.000Z",
      date: draft.date,
      status: draft.status,
      service: draft.service,
      slugs: draft.slugs,
      title: draft.title,
      description: draft.description,
      keywords: draft.keywords,
      body: draft.body,
      coverAlt: draft.coverAlt,
    },
  ]);
  assert.equal(stored.length, 1);
  assert.equal(stored[0]?.title.pt, "");
  assert.equal(stored[0]?.body.pt, "");
  assert.equal(stored[0]?.slugs.en, "costa-rica");
  assert.equal(stored[0]?.slugs.pt, "");
  assert.equal(stored[0]?.body.en, draft.body.en);
  assert.equal(stored[0]?.body.pt, "");
  assert.equal(stored[0]?.status, "draft");
  assert.equal(stored[0]?.service, "experiences");
});

test("a failed save names the missing English field", () => {
  const english = studioCopy("en").content.journal;
  const spanish = studioCopy("es").content.journal;
  assert.equal(english.englishMissing(["description"]), "English still needs a short description.");
  assert.equal(spanish.englishMissing(["description"]), "En inglés aún falta una descripción corta.");
  assert.equal(english.saveFailed("The journal file is missing."), "It could not be saved. The journal file is missing.");
  assert.equal(english.englishMissing(["description"]).includes("\u2014"), false);
  assert.equal(spanish.englishMissing(["title", "body"]).includes("\u2014"), false);
});

test("uppercase locale field names are empty, so the save explains what is missing", () => {
  const form = new FormData();
  form.set("titleEN", "Morning light in Nosara");
  form.set("descriptionEN", englishDescription);
  form.set("bodyEN", "## Light\n\nBody");
  form.set("slugEN", "costa-rica");
  form.set("titleES", "Luz");
  form.set("bodyES", "Cuerpo");
  form.set("slugES", "luz");
  const { draft, problem } = readJournalForm(form);
  assert.equal(draft.title.en, "");
  assert.equal(draft.body.en, "");
  assert.deepEqual(problem, {
    code: "english",
    missing: ["title", "description", "body"],
  });
});
