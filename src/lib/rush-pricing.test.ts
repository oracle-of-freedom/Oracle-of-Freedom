import assert from "node:assert/strict";
import test from "node:test";
import { formatFrom } from "./content";
import { mergeCatalog, type LiveSettings } from "./pricing";
import {
  DEFAULT_RUSH_PERCENT,
  formatAddonFrom,
  formatRushBullet,
  formatRushPriceLabel,
  resolveRushPercent,
  rushPriceForDisplay,
} from "./rush-pricing";

const DASH = /\u2013|\u2014/;

test("rush price labels use percentage and minimum in EN, ES and PT", () => {
  assert.equal(formatRushPriceLabel("en", 25, 75), "+25% of package, min €75");
  assert.equal(formatRushPriceLabel("es", 25, 75), "+25% del paquete, mín. 75 €");
  assert.equal(formatRushPriceLabel("pt", 30, 200), "+30% do pacote, mín. 200 €");
  assert.equal(formatRushBullet("en", 25, 75), "25% of your package price, never less than €75");
  assert.equal(formatRushBullet("es", 25, 75), "El 25% del precio de tu paquete, nunca menos de 75 €");
  assert.equal(formatRushBullet("pt", 25, 75), "25% do preço do teu pacote, nunca menos de 75 €");
  assert.equal(DASH.test(formatRushPriceLabel("en", 25, 75)), false);
  assert.equal(DASH.test(formatRushBullet("en", 25, 75)), false);
});

test("missing rush percent falls back to 25; 0 is kept; non-rush ids stay undefined", () => {
  assert.equal(resolveRushPercent("portrait-film-express"), DEFAULT_RUSH_PERCENT);
  assert.equal(resolveRushPercent("portrait-film-express", {}), DEFAULT_RUSH_PERCENT);
  assert.equal(resolveRushPercent("portrait-film-express", { rushPercent: 40 }), 40);
  assert.equal(resolveRushPercent("portrait-film-express", { rushPercent: 0 }), 0);
  assert.equal(resolveRushPercent("portrait-film-express", { rushPercent: 101 }), DEFAULT_RUSH_PERCENT);
  assert.equal(resolveRushPercent("portrait-film-express", { rushPercent: 12.5 }), DEFAULT_RUSH_PERCENT);
  assert.equal(resolveRushPercent("festival-day", { rushPercent: 40 }), undefined);
});

test("add-ons never render a from-to price range", () => {
  const ranged = formatFrom("en", 75, undefined, true, { to: 100 });
  assert.equal(ranged, "+ from €75");
  assert.equal(DASH.test(ranged), false);

  const rangedEs = formatFrom("es", 75, undefined, true, { to: 100 });
  assert.equal(rangedEs, "+ desde 75 €");
  assert.equal(DASH.test(rangedEs), false);

  assert.equal(formatAddonFrom("en", 75), "+ from €75");
  assert.equal(formatAddonFrom("en", 100, undefined, true), "+ from €100+");

  // Main packages may still show a guide range.
  const main = formatFrom("en", 75, undefined, false, { to: 100 });
  assert.equal(main, "from €75–100");
});

test("rush display uses percentage label when P > 0 and flat from-price when P is 0", () => {
  assert.equal(
    rushPriceForDisplay(
      "en",
      { id: "festival-express-photos", kind: "addon", rushPercent: 25, listFrom: 75 },
      75,
    ),
    "+25% of package, min €75",
  );
  assert.equal(
    rushPriceForDisplay(
      "en",
      { id: "festival-express-photos", kind: "addon", rushPercent: 0, listFrom: 75 },
      75,
    ),
    "+ from €75",
  );
});

test("mergeCatalog strips add-on to and applies the 25% rush fallback", () => {
  const settings: LiveSettings = { prices: {}, promos: [] };
  const items = mergeCatalog(settings);
  const photos = items.find((item) => item.id === "festival-express-photos");
  const teaser = items.find((item) => item.id === "festival-express-teaser");
  const weekend = items.find((item) => item.id === "festival-express-weekend");
  const day = items.find((item) => item.id === "festival-day");

  assert.ok(photos);
  assert.equal(photos.to, undefined);
  assert.equal(photos.rushPercent, 25);
  assert.equal(formatFrom("en", photos.listFrom, undefined, true, { to: 100 }), "+ from €75");

  assert.ok(teaser);
  assert.equal(teaser.to, undefined);
  assert.equal(teaser.rushPercent, 25);

  assert.ok(weekend);
  assert.equal(weekend.rushPercent, 25);

  assert.ok(day);
  assert.equal(day.rushPercent, undefined);

  const withSaved = mergeCatalog({
    prices: {
      "festival-express-photos": { from: 75, visible: true, rushPercent: 40 },
      "portrait-film-express": { from: 75, visible: true },
    },
    promos: [],
  });
  assert.equal(withSaved.find((item) => item.id === "festival-express-photos")?.rushPercent, 40);
  assert.equal(withSaved.find((item) => item.id === "portrait-film-express")?.rushPercent, 25);
});
