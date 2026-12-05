import assert from "node:assert/strict";
import test from "node:test";
import { toWorkedWithView } from "./live-public";
import { resolveWorkedWithLabel, type WorkedWith } from "./live-content";
import { publicWorkedWithClients, shouldShowWorkedWith, workedWithLabelForLocale } from "./worked-with";

function sample(overrides: Partial<WorkedWith> = {}): WorkedWith {
  return {
    enabled: true,
    originalLogos: false,
    label: { en: "", es: "", pt: "" },
    clients: [],
    ...overrides,
  };
}

test("hidden when switched off or list is empty", () => {
  const withClients = sample({
    clients: [{ id: "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa", name: "One" }],
  });
  assert.equal(shouldShowWorkedWith(toWorkedWithView(withClients)), true);
  assert.equal(shouldShowWorkedWith(toWorkedWithView({ ...withClients, enabled: false })), false);
  assert.equal(shouldShowWorkedWith(toWorkedWithView({ ...withClients, clients: [] })), false);
});

test("client order is preserved", () => {
  const view = toWorkedWithView(
    sample({
      clients: [
        { id: "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa", name: "First" },
        { id: "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb", name: "Second" },
        { id: "cccccccc-cccc-cccc-cccc-cccccccccccc", name: "Third" },
      ],
    }),
  );
  assert.deepEqual(
    view.clients.map((item) => item.name),
    ["First", "Second", "Third"],
  );
});

test("label fallback per language", () => {
  const label = resolveWorkedWithLabel({ en: "", es: "", pt: "" });
  assert.equal(label.en, "Worked with");
  assert.equal(label.es, "Hemos trabajado con");
  assert.equal(label.pt, "Trabalhei com");

  const custom = resolveWorkedWithLabel({ en: "Partners", es: "", pt: "" });
  assert.equal(custom.en, "Partners");
  assert.equal(custom.es, "Partners");
  assert.equal(custom.pt, "Partners");

  const view = toWorkedWithView(sample({ label: custom }));
  assert.equal(workedWithLabelForLocale(view, "en"), "Partners");
  assert.equal(workedWithLabelForLocale(view, "es"), "Partners");
  assert.equal(workedWithLabelForLocale(view, "pt"), "Partners");
});

test("a client switched off is hidden on the site and kept in the list", () => {
  const view = toWorkedWithView(
    sample({
      clients: [
        { id: "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa", name: "Shown" },
        { id: "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb", name: "Hidden", enabled: false },
      ],
    }),
  );
  assert.equal(view.clients.length, 2);
  assert.equal(view.clients[1]?.enabled, false);
  assert.deepEqual(
    publicWorkedWithClients(view).map((item) => item.name),
    ["Shown"],
  );
  assert.equal(shouldShowWorkedWith(view), true);
});

test("logo stays optional", () => {
  const view = toWorkedWithView(
    sample({
      clients: [
        { id: "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa", name: "No logo" },
        {
          id: "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb",
          name: "With logo",
          logoMediaId: "11111111-1111-1111-1111-111111111111",
          logoContentType: "image/png",
        },
      ],
    }),
  );
  assert.equal(view.clients[0].logoSrc, undefined);
  assert.equal(view.clients[1].logoSrc, "/api/media/11111111-1111-1111-1111-111111111111");
});
