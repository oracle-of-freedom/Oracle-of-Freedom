import assert from "node:assert/strict";
import test from "node:test";
import { firstEmailSections } from "./proposal-defaults";
import { tierIncludedLines } from "./proposal-tiers";
import { findSection, parseProposal, parseTemplate } from "./proposals";

function shell(sections: unknown[], extras: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    id: "prop_compact",
    slug: "compact-sample",
    previewToken: "tok",
    templateId: "tmpl",
    templateKind: "custom",
    clientName: "Sample",
    projectTitle: "Photo and film",
    status: "draft",
    createdAt: "2026-12-01T00:00:00.000Z",
    updatedAt: "2026-12-01T00:00:00.000Z",
    proposalDate: "2026-12-01",
    validUntil: "2026-12-31",
    viewCount: 0,
    lastOpenedAt: "",
    sections,
    ...extras,
  };
}

const detailedTier = {
  id: "tier1",
  name: "One day",
  tagline: "A calm day.",
  discountPercent: 10,
  priceOverrideUsd: 800,
  keeper: "do not invent fields, but keep known ones",
  lines: [
    { id: "l1", kind: "creative", label: "Stay day", valueUsd: 963, note: "On site" },
    { id: "l2", kind: "licence", label: "Usage", valueUsd: 0 },
  ],
};

function tiersSection(data: Record<string, unknown>) {
  return {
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
      tiers: [detailedTier],
      ...data,
    },
  };
}

const signOff = { id: "sec_sign", type: "signOff", enabled: true, data: { intro: "" } };

test("tiers without compact stay on the full breakdown", () => {
  const parsed = parseProposal(shell([tiersSection({}), signOff]));
  assert.ok(parsed);
  const tiers = findSection(parsed.sections, "tiers");
  assert.ok(tiers);
  assert.equal(tiers.data.compact, undefined);
  assert.equal("compact" in tiers.data, false);
  const tier = tiers.data.tiers[0];
  assert.ok(tier);
  assert.equal("includes" in tier, false);
  assert.equal(tier.priceOverrideUsd, 800);
  assert.equal(tier.lines[0]?.note, "On site");
  assert.equal(tier.lines[0]?.valueUsd, 963);
  assert.equal(tier.lines[1]?.label, "Usage");
  assert.equal(tiers.data.depositPercent, 50);
  assert.equal(tiers.data.balanceLine, "Balance on delivery.");
  const again = parseProposal(JSON.parse(JSON.stringify(parsed)));
  assert.deepEqual(again, parsed);
});

test("compact tiers keep includes, prices, and a round trip", () => {
  const long = "x".repeat(240);
  const parsed = parseProposal(
    shell([
      tiersSection({
        compact: true,
        futureField: "leave unknown keys out, keep the rest",
        tiers: [
          {
            ...detailedTier,
            includes: ["  Two days of photo and film  ", "", "A short film", "Aerial stills", "One round of changes", "Dropped fifth"],
          },
          {
            id: "tier2",
            name: "Photo day",
            tagline: "Stills only.",
            discountPercent: 15,
            includes: ["   ", long, 12, "Drone stills"],
            lines: [{ id: "l3", kind: "creative", label: "Photo day", valueUsd: 500 }],
          },
        ],
      }),
      signOff,
    ]),
  );
  assert.ok(parsed);
  const tiers = findSection(parsed.sections, "tiers");
  assert.ok(tiers);
  assert.equal(tiers.data.compact, true);
  assert.equal("futureField" in tiers.data, false);
  assert.deepEqual(tiers.data.tiers[0]?.includes, [
    "Two days of photo and film",
    "A short film",
    "Aerial stills",
    "One round of changes",
  ]);
  assert.equal(tiers.data.tiers[0]?.priceOverrideUsd, 800);
  assert.equal(tiers.data.tiers[0]?.lines[0]?.note, "On site");
  assert.equal(tiers.data.tiers[1]?.includes?.[0]?.length, 200);
  assert.deepEqual(tiers.data.tiers[1]?.includes?.slice(1), ["Drone stills"]);
  assert.equal(tiers.data.tiers[1]?.lines[0]?.valueUsd, 500);
  const again = parseProposal(JSON.parse(JSON.stringify(parsed)));
  assert.deepEqual(again, parsed);
});

test("missing, false, or non-boolean compact stays off and blank includes are dropped", () => {
  for (const compact of [false, "true", 1, null, "compact"]) {
    const parsed = parseProposal(shell([tiersSection({ compact, tiers: [{ ...detailedTier, includes: "not-a-list" }] }), signOff]));
    const tiers = parsed ? findSection(parsed.sections, "tiers") : undefined;
    assert.equal(tiers?.data.compact, undefined, `compact ${String(compact)} should stay off`);
    assert.equal(tiers ? "includes" in tiers.data.tiers[0]! : false, false);
  }
  const empty = parseProposal(
    shell([tiersSection({ compact: true, tiers: [{ ...detailedTier, includes: [" ", ""] }] }), signOff]),
  );
  const tiers = empty ? findSection(empty.sections, "tiers") : undefined;
  assert.equal(tiers?.data.compact, true);
  assert.equal(tiers ? "includes" in tiers.data.tiers[0]! : true, false);
});

test("compact includes survive a template parse", () => {
  const parsed = parseTemplate({
    id: "tmpl_compact",
    name: "Compact sample",
    kind: "custom",
    createdAt: "2026-12-01T00:00:00.000Z",
    updatedAt: "2026-12-01T00:00:00.000Z",
    sections: [
      tiersSection({
        compact: true,
        tiers: [{ ...detailedTier, includes: ["Photo and film", "A short film"] }],
      }),
      signOff,
    ],
  });
  assert.ok(parsed);
  const tiers = findSection(parsed.sections, "tiers");
  assert.equal(tiers?.data.compact, true);
  assert.deepEqual(tiers?.data.tiers[0]?.includes, ["Photo and film", "A short film"]);
});

test("included lines prefer the short list, otherwise the line labels, and stop at four", () => {
  assert.deepEqual(
    tierIncludedLines({
      includes: [" Photo and film ", "", "A short film"],
      lines: [{ label: "Priced line" }],
    }),
    ["Photo and film", "A short film"],
  );
  assert.deepEqual(
    tierIncludedLines({
      lines: [
        { label: " One " },
        { label: "" },
        { label: "Two" },
        { label: "Three" },
        { label: "Four" },
        { label: "Five" },
      ],
    }),
    ["One", "Two", "Three", "Four"],
  );
  assert.deepEqual(tierIncludedLines({ includes: [" "], lines: [{ label: "Stay day" }] }), ["Stay day"]);
});

test("starter tiers are not compact", () => {
  const tiers = firstEmailSections().find((section) => section.type === "tiers");
  assert.equal(tiers?.type, "tiers");
  if (tiers?.type === "tiers") assert.equal(tiers.data.compact, undefined);
});
