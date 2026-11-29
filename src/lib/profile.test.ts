import assert from "node:assert/strict";
import test from "node:test";
import { mergeCatalog } from "./pricing";
import {
  DEFAULT_PROFILE_TERMS,
  droneAddonOpeningPrice,
  emptyProfileSettings,
  formatProfileFromPrice,
  isProfilePublished,
  parseProfileSettings,
  profileServiceFromPrice,
  resolveProfileTerms,
  resolveServiceDescription,
} from "./profile";
import { buildProfileView } from "./profile-view";
import { openingPrice } from "./pricing";

test("unpublished by default and 404 helper", () => {
  const empty = emptyProfileSettings();
  assert.equal(empty.published, false);
  assert.equal(isProfilePublished(empty), false);
  assert.equal(isProfilePublished(parseProfileSettings({ published: true })), true);
  assert.equal(isProfilePublished(parseProfileSettings({ published: "yes" })), false);
});

test("prices read from pricing catalog, never typed on the profile", () => {
  const catalog = mergeCatalog({ prices: {}, promos: [] });
  const retreats = openingPrice(catalog, "retreats");
  const portraits = openingPrice(catalog, "portraits");
  const drone = droneAddonOpeningPrice(catalog);

  assert.equal(typeof retreats, "number");
  assert.equal(profileServiceFromPrice(catalog, "retreats"), retreats);
  assert.equal(profileServiceFromPrice(catalog, "portraits"), portraits);
  assert.equal(profileServiceFromPrice(catalog, "drone"), drone);
  assert.ok(drone != null && drone > 0);

  const labeled = formatProfileFromPrice("en", "retreats", retreats);
  assert.match(labeled, /from/);
  assert.ok(!labeled.includes("Costa Rica"));
});

test("empty Worked with and testimonial blocks stay empty in the view", () => {
  const catalog = mergeCatalog({ prices: {}, promos: [] });
  const view = buildProfileView({
    profile: {
      ...emptyProfileSettings(),
      published: true,
      services: ["portraits"],
      testimonialIds: ["missing-review"],
    },
    locale: "en",
    catalog,
    portfolioImages: [],
    workedWith: {
      enabled: true,
      originalLogos: false,
      label: { en: "Worked with", es: "He trabajado con", pt: "Trabalhei com" },
      clients: [],
    },
    reviewsById: new Map(),
  });

  assert.equal(view.workedWith.length, 0);
  assert.equal(view.testimonials.length, 0);
  assert.equal(view.services.length, 1);
  assert.equal(view.services[0].amount, openingPrice(catalog, "portraits"));
});

test("language fallbacks for terms, positioning and service descriptions", () => {
  assert.equal(resolveProfileTerms({ en: "", es: "", pt: "" }, "en"), DEFAULT_PROFILE_TERMS.en);
  assert.equal(resolveProfileTerms({ en: "", es: "", pt: "" }, "es"), DEFAULT_PROFILE_TERMS.es);
  assert.equal(resolveProfileTerms({ en: "Custom EN", es: "", pt: "" }, "es"), "Custom EN");
  assert.equal(resolveProfileTerms({ en: "Custom EN", es: "Custom ES", pt: "" }, "pt"), "Custom EN");

  const descriptions = emptyProfileSettings().serviceDescriptions;
  descriptions.portraits = { en: "EN line", es: "", pt: "" };
  assert.equal(resolveServiceDescription("portraits", descriptions, "es"), "EN line");
  assert.equal(resolveServiceDescription("drone", descriptions, "en"), "");

  const catalog = mergeCatalog({ prices: {}, promos: [] });
  const view = buildProfileView({
    profile: {
      ...emptyProfileSettings(),
      published: true,
      positioning: { en: "EN position", es: "", pt: "" },
      bio: { en: "EN bio", es: "", pt: "PT bio" },
    },
    locale: "es",
    catalog,
    portfolioImages: [],
    workedWith: {
      enabled: false,
      originalLogos: false,
      label: { en: "", es: "", pt: "" },
      clients: [],
    },
    reviewsById: new Map(),
  });
  assert.equal(view.positioning, "EN position");
  assert.equal(view.bio, "EN bio");

  const viewPt = buildProfileView({
    profile: {
      ...emptyProfileSettings(),
      published: true,
      bio: { en: "EN bio", es: "", pt: "PT bio" },
    },
    locale: "pt",
    catalog,
    portfolioImages: [],
    workedWith: {
      enabled: false,
      originalLogos: false,
      label: { en: "", es: "", pt: "" },
      clients: [],
    },
    reviewsById: new Map(),
  });
  assert.equal(viewPt.bio, "PT bio");
});

test("parseProfileSettings never invents clients, quotes or numbers", () => {
  const parsed = parseProfileSettings({});
  assert.deepEqual(parsed.services, []);
  assert.deepEqual(parsed.photoIds, []);
  assert.deepEqual(parsed.testimonialIds, []);
  assert.equal(parsed.positioning.en, "");
  assert.equal(parsed.bio.en, "");
  assert.equal(parsed.showInstagram, false);
});
