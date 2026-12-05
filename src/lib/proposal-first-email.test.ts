import assert from "node:assert/strict";
import test from "node:test";
import { firstEmailSections } from "./proposal-defaults";
import { deckPages } from "./proposal-deck";
import { isTileMatched, resolveProjectTile, type DeckCatalog } from "./proposal-projects";
import { eurToUsd } from "./proposal-rates";
import { importTemplateFromJson, buildTemplateExport } from "./proposal-template-io";
import {
  computeTier,
  defaultDiscountPercent,
  presetTiers,
} from "./proposal-tiers";
import { parseProposal, parseTemplate, type Proposal, type ProposalSection } from "./proposals";

const FORBIDDEN = /\b(we|our|team|crew)\b/i;
const DASH = /[\u2014\u2013]/;
const PHOTOGRAPHER = /i['’]m a photographer/i;

function shell(sections: ProposalSection[], deckVersion: "full" | "short"): Proposal {
  return {
    id: "prop_test",
    slug: "norte-ab12",
    previewToken: "tok",
    templateId: "tmpl_first_email",
    templateKind: "firstEmail",
    clientName: "Norte",
    projectTitle: "Photo and film",
    status: "draft",
    createdAt: "2026-12-01T00:00:00.000Z",
    updatedAt: "2026-12-01T00:00:00.000Z",
    proposalDate: "2026-12-01",
    validUntil: "2026-12-31",
    viewCount: 0,
    lastOpenedAt: "",
    deckVersion,
    sections,
  };
}

test("published EUR rates round half up to whole dollars", () => {
  assert.equal(eurToUsd(475), 523);
  assert.equal(eurToUsd(650), 715);
  assert.equal(eurToUsd(875), 963);
  assert.equal(eurToUsd(235), 259);
  assert.equal(eurToUsd(895), 985);
});

test("default discounts are 20, 15, 10 for three tiers and 20, 10 for two", () => {
  assert.deepEqual(
    [0, 1, 2].map((index) => defaultDiscountPercent(3, index)),
    [20, 15, 10],
  );
  assert.deepEqual(
    [0, 1].map((index) => defaultDiscountPercent(2, index)),
    [20, 10],
  );
});

test("stay, retreat and festival presets match the agreed prices", () => {
  const expectQuote = (
    preset: "stay" | "retreat" | "festival",
    expected: { value: number; discount: number; price: number; deposit: number }[],
  ) => {
    const quotes = presetTiers(preset).map((tier) => computeTier(tier, 50));
    assert.deepEqual(
      quotes.map((quote) => ({
        value: quote.valueTotalUsd,
        discount: quote.discountPercent,
        price: quote.priceUsd,
        deposit: quote.depositUsd,
      })),
      expected,
    );
  };
  expectQuote("stay", [
    { value: 2201, discount: 20, price: 1760, deposit: 880 },
    { value: 1238, discount: 15, price: 1050, deposit: 525 },
    { value: 688, discount: 10, price: 620, deposit: 310 },
  ]);
  expectQuote("retreat", [
    { value: 2338, discount: 20, price: 1870, deposit: 935 },
    { value: 1414, discount: 15, price: 1200, deposit: 600 },
    { value: 699, discount: 10, price: 630, deposit: 315 },
  ]);
  expectQuote("festival", [
    { value: 3539, discount: 20, price: 2830, deposit: 1415 },
    { value: 2152, discount: 15, price: 1830, deposit: 915 },
    { value: 985, discount: 10, price: 890, deposit: 445 },
  ]);
});

test("first-email full deck is 10 pages and short deck is 7", () => {
  const sections = firstEmailSections();
  const full = deckPages(shell(sections, "full"));
  const short = deckPages(shell(sections, "short"));
  assert.equal(full.length, 10);
  assert.deepEqual(
    full.map((page) => page.sections.map((section) => section.type).join("+")),
    [
      "cover",
      "noticed",
      "objectives",
      "plan",
      "proof",
      "projectsGrid",
      "about",
      "workedWith",
      "tiers",
      "nextStep+signOff",
    ],
  );
  assert.equal(short.length, 7);
  assert.deepEqual(
    short.map((page) => page.sections.map((section) => section.type).join("+")),
    ["cover", "noticed", "objectives", "proof", "about+workedWith", "tiers", "nextStep+signOff"],
  );
  const switchedOff = sections.map((section) =>
    section.type === "proof" ? { ...section, enabled: false } : section,
  );
  assert.equal(deckPages(shell(switchedOff, "full")).some((page) => page.sections.some((s) => s.type === "proof")), false);
  assert.equal(deckPages(shell(switchedOff, "short")).some((page) => page.sections.some((s) => s.type === "proof")), false);
});

test("starter copy has no dashes, no we or our or crew, and no photographer line", () => {
  const text = JSON.stringify(firstEmailSections());
  assert.equal(DASH.test(text), false);
  assert.equal(FORBIDDEN.test(text), false);
  assert.equal(PHOTOGRAPHER.test(text), false);
});

test("new blocks and the gap card round trip through parseProposal", () => {
  const raw = {
    id: "prop_round",
    slug: "casa-ab12",
    previewToken: "tok",
    templateId: "tmpl_first_email",
    templateKind: "firstEmail",
    clientName: "Casa",
    projectTitle: "Photo and film",
    status: "draft",
    deckVersion: "short",
    createdAt: "2026-12-01T00:00:00.000Z",
    updatedAt: "2026-12-01T00:00:00.000Z",
    proposalDate: "2026-12-01",
    validUntil: "2026-12-31",
    sections: [
      {
        id: "sec_cover",
        type: "cover",
        enabled: true,
        versions: ["full", "short"],
        data: {
          clientName: "Casa",
          kicker: "Prepared for Casa",
          headline: "Photo and film",
          subtitle: "A slow morning",
          datesLine: "In Costa Rica 14 Dec to 31 Mar",
          heroImage: null,
          proposalDate: "2026-12-01",
        },
      },
      {
        id: "sec_noticed",
        type: "noticed",
        enabled: true,
        data: {
          heading: "What I noticed",
          gap: {
            headline: "Beautiful rooms, no morning film",
            evidence: "The homepage shows rooms and a pool.",
            source: "your website homepage, Dec 2026",
            fill: "A short film of a slow day, shot alone.",
          },
          opportunity: "A short honest body of work.",
          cards: [{ id: "c1", title: "Strength", body: "The rooms" }],
        },
      },
      {
        id: "sec_obj",
        type: "objectives",
        enabled: true,
        data: {
          heading: "Objectives",
          statement: "The aim is to show the place.",
          items: [{ id: "o1", title: "Focus", body: "They feel welcome." }],
          closingLine: "Tell me if I have misread this.",
        },
      },
      {
        id: "sec_grid",
        type: "projectsGrid",
        enabled: true,
        versions: ["full"],
        data: {
          heading: "Recent projects",
          subline: "Tap a tile to open it.",
          tiles: [
            {
              id: "t1",
              kind: "film",
              title: "Creed music video",
              descriptor: "",
              href: "https://www.youtube.com/watch?v=eSWG_FdrtlM",
              image: null,
              match: { url: "https://www.youtube.com/watch?v=eSWG_FdrtlM" },
            },
          ],
        },
      },
      {
        id: "sec_about",
        type: "about",
        enabled: true,
        data: {
          heading: "About Oracle of Freedom",
          body: "I am Agota.",
          chips: ["10+ years in photo and film"],
          whatIDo: "Retreats and gatherings.",
          photo: { src: "/images/portfolio/agota-red-jacket-camera-at-eye.jpg", alt: "Agota holding a camera to her eye." },
        },
      },
      {
        id: "sec_names",
        type: "workedWith",
        enabled: true,
        data: {
          heading: "Worked with",
          items: [{ id: "w1", name: "Bliss Burn", enabled: true }],
        },
      },
      {
        id: "sec_tiers",
        type: "tiers",
        enabled: true,
        data: {
          heading: "Your options",
          intro: "Tailored, from my normal rates.",
          depositPercent: 50,
          currencyNote: "All prices in USD",
          usageLine: "Commercial licence for your own marketing is included.",
          deliveryLine: "Photos in 1 to 2 weeks.",
          changesLine: "One round of changes included.",
          balanceLine: "Balance on delivery.",
          footerLine: "Anything outside these options is booked at my normal rates.",
          tiers: [
            {
              id: "tier1",
              name: "One day",
              tagline: "A calm day.",
              discountPercent: 10,
              lines: [{ id: "l1", kind: "creative", label: "Stay day", valueUsd: 963 }],
            },
          ],
        },
      },
      {
        id: "sec_next",
        type: "nextStep",
        enabled: true,
        data: {
          heading: "Next step",
          body: "A 15-minute call.",
          closingLine: "Thank you for looking.",
          ctaLabel: "Book a 15-minute call",
          ctaHref: "mailto:agota@oracleoffreedom.com",
          validUntilLabel: "Offer valid until",
          portfolioLine: "You can see my work here: https://oracleoffreedom.com/portfolio",
        },
      },
      { id: "sec_sign", type: "signOff", enabled: true, data: { intro: "" } },
    ],
  };
  const first = parseProposal(raw);
  assert.ok(first);
  assert.equal(first.deckVersion, "short");
  const again = parseProposal(JSON.parse(JSON.stringify(first)));
  assert.deepEqual(again, first);
  const noticed = first.sections.find((section) => section.type === "noticed");
  assert.equal(noticed?.type === "noticed" ? noticed.data.gap?.headline : "", "Beautiful rooms, no morning film");
  const cover = first.sections.find((section) => section.type === "cover");
  assert.equal(cover?.type === "cover" ? cover.data.datesLine : "", "In Costa Rica 14 Dec to 31 Mar");
  const grid = first.sections.find((section) => section.type === "projectsGrid");
  assert.deepEqual(grid?.versions, ["full"]);
});

test("tiles match by client and service, films by url, and unmatched tiles stay empty", () => {
  const catalog: DeckCatalog = {
    images: [
      {
        src: "/images/portfolio/rewild.jpg",
        alt: "Rewild",
        client: "Rewild Festival",
        location: "Costa Rica",
        service: "festivals",
      },
      {
        src: "/images/portfolio/other.jpg",
        alt: "Other",
        client: "Someone else",
        location: "Panama",
        service: "festivals",
      },
    ],
    films: [
      {
        url: "https://www.youtube.com/watch?v=eSWG_FdrtlM",
        posterSrc: "/images/portfolio/creed.jpg",
        alt: "Creed",
        client: "Creed",
        location: "Studio",
        service: "festivals",
      },
    ],
  };
  const photo = resolveProjectTile(
    {
      id: "p",
      kind: "photos" as const,
      title: "Rewild Festival photography",
      descriptor: "",
      href: "https://oracleoffreedom.com/portfolio",
      image: null,
      match: { client: "Rewild", service: "festivals" },
    },
    catalog,
  );
  const photoImage = photo.image as { src?: string } | null;
  assert.equal(photoImage?.src, "/images/portfolio/rewild.jpg");
  assert.equal(photo.title, "Rewild Festival Festival photography");
  assert.equal(photo.descriptor, "Costa Rica");
  assert.equal(isTileMatched(photo), true);

  const film = resolveProjectTile(
    {
      id: "f",
      kind: "film" as const,
      title: "Creed music video",
      descriptor: "",
      href: "https://www.youtube.com/watch?v=eSWG_FdrtlM",
      image: null,
      match: { url: "https://youtu.be/eSWG_FdrtlM" },
    },
    catalog,
  );
  const filmImage = film.image as { src?: string } | null;
  assert.equal(filmImage?.src, "/images/portfolio/creed.jpg");
  assert.equal(film.href, "https://www.youtube.com/watch?v=eSWG_FdrtlM");

  const missed = resolveProjectTile(
    {
      id: "m",
      kind: "photos" as const,
      title: "Kliq photography",
      descriptor: "",
      href: "https://oracleoffreedom.com/portfolio",
      image: { src: "/images/portfolio/guess.jpg", alt: "guess" },
      match: { client: "Kliq", service: "festivals" },
    },
    catalog,
  );
  assert.equal(missed.image, null);
  assert.equal(isTileMatched(missed), false);
  assert.equal(missed.title, "Kliq photography");
});

test("first-email template export and import keep the blocks", () => {
  const sections = firstEmailSections();
  const template = {
    id: "tmpl_first_email",
    name: "First-email deck",
    kind: "firstEmail" as const,
    createdAt: "2026-12-01T00:00:00.000Z",
    updatedAt: "2026-12-01T00:00:00.000Z",
    sections,
  };
  const exported = buildTemplateExport(template, new Date("2026-12-05T12:00:00.000Z"));
  const imported = importTemplateFromJson({
    ...exported,
    sections: [...exported.sections, { id: "mystery", type: "not-a-block", enabled: true, data: {} }],
  });
  assert.equal(imported.ok, true);
  if (!imported.ok) return;
  assert.equal(imported.skippedBlocks, 1);
  assert.match(imported.message, /skipped 1 unknown block/);
  const parsed = parseTemplate(imported.template);
  assert.ok(parsed);
  assert.equal(parsed.kind, "firstEmail");
  assert.notEqual(parsed.id, "tmpl_first_email");
  const types = parsed.sections.map((section) => section.type);
  assert.ok(types.includes("objectives"));
  assert.ok(types.includes("projectsGrid"));
  assert.ok(types.includes("about"));
  assert.ok(types.includes("workedWith"));
  assert.ok(types.includes("tiers"));
  assert.equal(types.includes("not-a-block" as never), false);
});
