import assert from "node:assert/strict";
import { test } from "node:test";
import {
  formatPhotoCreditLine,
  normalizePhotoCredit,
  resolvePhotoAlt,
} from "./photo-credit";

test("formats full caption with for-word by locale", () => {
  const credit = {
    location: "Rewild Festival, Portugal",
    client: "Rewild",
    service: "festivals" as const,
  };
  assert.equal(
    formatPhotoCreditLine(credit, "en"),
    "Rewild Festival, Portugal · for Rewild · Festival photography",
  );
  assert.equal(
    formatPhotoCreditLine(credit, "es"),
    "Rewild Festival, Portugal · para Rewild · Fotografía de festivales",
  );
  assert.equal(
    formatPhotoCreditLine(credit, "pt"),
    "Rewild Festival, Portugal · para Rewild · Fotografia de festivais",
  );
});

test("omits empty caption parts", () => {
  assert.equal(
    formatPhotoCreditLine({ location: "Ericeira", client: "", service: "" }, "en"),
    "Ericeira",
  );
  assert.equal(
    formatPhotoCreditLine({ location: "", client: "Nova", service: "portraits" }, "en"),
    "for Nova · Portrait photography",
  );
  assert.equal(formatPhotoCreditLine({ location: "", client: "", service: "" }, "en"), null);
});

test("builds stronger alt from credit", () => {
  assert.equal(
    resolvePhotoAlt("A dancer", { location: "Rewild Festival, Portugal", client: "", service: "festivals" }, "en"),
    "Festival photography at Rewild Festival, Portugal",
  );
  assert.equal(
    resolvePhotoAlt("A dancer", { location: "", client: "Rewild", service: "festivals" }, "es"),
    "Fotografía de festivales para Rewild",
  );
  assert.equal(
    resolvePhotoAlt("Couple by the sea", { location: "", client: "", service: "" }, "en"),
    "Couple by the sea",
  );
});

test("strips em and en dashes from typed credit fields", () => {
  const credit = normalizePhotoCredit({
    location: "Bliss Burn—Costa Rica",
    client: "Bliss–Burn",
    service: "festivals",
  });
  assert.equal(credit.location, "Bliss Burn, Costa Rica");
  assert.equal(credit.client, "Bliss, Burn");
  assert.equal(credit.service, "festivals");
});
