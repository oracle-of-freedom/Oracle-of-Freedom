import assert from "node:assert/strict";
import test from "node:test";
import {
  buildProjectCatalog,
  deckWorkedWithClients,
  groupCatalog,
  hiddenIdsForNewDeck,
  matchDefaultTiles,
  resolveStoredTile,
  searchCatalog,
  upgradeWorkedWithDeck,
  type CatalogFilm,
  type CatalogPhoto,
  type SharedClient,
} from "./proposal-project-catalog";

const photos: CatalogPhoto[] = [
  {
    id: "rewild-1",
    src: "/images/portfolio/rewild.jpg",
    alt: "Rewild crowd",
    credit: { client: "Rewild Festival", location: "Ireland", service: "festivals" },
  },
  {
    id: "bliss-fest",
    src: "/images/portfolio/bliss-fest.jpg",
    alt: "Bliss Burn stage",
    credit: { client: "Bliss Burn", location: "Costa Rica", service: "festivals" },
  },
  {
    id: "bliss-retreat",
    src: "/images/portfolio/bliss-retreat.jpg",
    alt: "Bliss Burn retreat",
    credit: { client: "Bliss Burn", location: "Costa Rica", service: "retreats" },
  },
  {
    id: "envision-1",
    src: "/images/portfolio/envision.jpg",
    alt: "Envision",
    credit: { client: "Envision", location: "Costa Rica", service: "festivals" },
  },
  {
    id: "plain",
    src: "/images/portfolio/plain.jpg",
    alt: "No credit",
  },
];

const films: CatalogFilm[] = [
  {
    id: "bliss-after",
    url: "https://www.instagram.com/p/DZV1Sx6M3EJ/",
    posterSrc: "/images/portfolio/bliss-after.jpg",
    caption: "Bliss Burn aftermovie",
    credit: { client: "Bliss Burn", location: "Costa Rica", service: "festivals" },
  },
  {
    id: "bliss-fire",
    url: "https://www.instagram.com/p/DYfToHuh_bu/",
    posterSrc: "/images/portfolio/bliss-fire.jpg",
    caption: "Fire reel",
  },
  {
    id: "envision-film",
    url: "https://www.instagram.com/p/DVq-Kd2FfV2/",
    posterSrc: "/images/portfolio/envision-film.jpg",
    caption: "Envision aftermovie",
    credit: { client: "Envision", location: "Uvita", service: "festivals" },
  },
  {
    id: "creed",
    url: "https://www.youtube.com/watch?v=eSWG_FdrtlM",
    posterSrc: "/images/portfolio/creed.jpg",
    caption: "Creed",
    credit: { client: "Creed", location: "", service: "" },
  },
  {
    id: "unlabelled-other",
    url: "https://www.youtube.com/watch?v=not-approved",
    posterSrc: "/images/portfolio/other.jpg",
    caption: "Unlabelled",
  },
];

test("catalog groups labelled work by client and leaves unlabelled items out", () => {
  const items = buildProjectCatalog(photos, films);
  assert.equal(items.some((item) => item.id === "plain"), false);
  assert.equal(items.some((item) => item.id === "film:unlabelled-other"), false);
  assert.equal(items.some((item) => item.id === "film:bliss-fire"), true);
  const groups = groupCatalog(items);
  assert.deepEqual(
    groups.map((group) => group.name),
    ["Bliss Burn", "Creed", "Envision", "Rewild Festival", "Other"],
  );
  const bliss = groups.find((group) => group.name === "Bliss Burn")!;
  assert.deepEqual(
    bliss.items.map((item) => item.id),
    ["bliss-fest", "bliss-retreat", "film:bliss-after"],
  );
  assert.deepEqual(groups.find((group) => group.name === "Other")!.items.map((item) => item.id), ["film:bliss-fire"]);
});

test("search matches client, location, service label and film caption", () => {
  const items = buildProjectCatalog(photos, films);
  assert.deepEqual(
    searchCatalog(items, "ireland").map((item) => item.id),
    ["rewild-1"],
  );
  assert.equal(searchCatalog(items, "festival photography").length > 0, true);
  assert.deepEqual(
    searchCatalog(items, "fire reel").map((item) => item.id),
    ["film:bliss-fire"],
  );
  assert.equal(searchCatalog(items, "no-such-place").length, 0);
});

test("default tiles match the approved set and skip what is missing", () => {
  const items = buildProjectCatalog(photos, films);
  const seeds = matchDefaultTiles(items);
  assert.equal(seeds.length, 8);
  assert.equal(seeds[0]?.sourceId, "rewild-1");
  assert.equal(seeds[1]?.sourceId, "film:bliss-after");
  assert.equal(seeds[2]?.sourceId, "bliss-fest");
  assert.equal(seeds[3]?.sourceId, "film:bliss-fire");
  assert.equal(seeds[4]?.sourceId, "bliss-retreat");
  assert.equal(seeds[5]?.sourceId, "film:envision-film");
  assert.equal(seeds[6]?.sourceId, "film:creed");
  assert.equal(seeds[7]?.sourceId, "envision-1");
  const missing = matchDefaultTiles(buildProjectCatalog([], []));
  assert.equal(missing.every((tile) => !tile.sourceId), true);
});

test("a stored tile with a missing source stays unresolved", () => {
  const items = buildProjectCatalog(photos, films);
  const live = resolveStoredTile({ id: "t1", sourceId: "rewild-1" }, items);
  assert.equal(live.matched, true);
  assert.equal(live.title, "Rewild Festival Festival photography");
  const renamed = resolveStoredTile({ id: "t1", sourceId: "rewild-1", titleOverride: "Rewild stills" }, items);
  assert.equal(renamed.title, "Rewild stills");
  const gone = resolveStoredTile({ id: "t2", sourceId: "missing", title: "Old tile" }, items);
  assert.equal(gone.matched, false);
  assert.equal(gone.imageSrc, "");
  const fire = resolveStoredTile(
    { id: "t3", sourceId: "film:bliss-fire", title: "Bliss Burn fire and performer reel" },
    items,
  );
  assert.equal(fire.matched, true);
  assert.equal(fire.title, "Bliss Burn fire and performer reel");
  const labelled = resolveStoredTile(
    { id: "t4", sourceId: "film:bliss-fire", title: "Bliss Burn fire and performer reel" },
    buildProjectCatalog(photos, [
      { ...films[1]!, credit: { client: "Bliss Burn", location: "Costa Rica", service: "festivals" } },
    ]),
  );
  assert.equal(labelled.title, "Bliss Burn Festival photography");
});

test("worked with upgrade hides switched-off names and does not invent missing ones", () => {
  const clients: SharedClient[] = [
    { id: "a", name: "Bliss Burn", enabled: true },
    { id: "b", name: "Sage Farris", enabled: true },
    { id: "c", name: "Rewild Festival", enabled: false },
    { id: "d", name: "New client", enabled: true },
  ];
  const upgraded = upgradeWorkedWithDeck(
    {
      heading: "Worked with",
      items: [
        { name: "Bliss Burn", enabled: true },
        { name: "Sage Farris", enabled: false },
        { name: "Wild Collective Ireland", enabled: true },
      ],
    },
    clients,
  );
  assert.deepEqual(upgraded.unmatchedNames, ["Wild Collective Ireland"]);
  assert.equal(upgraded.hiddenIds.includes("b"), true);
  assert.equal(upgraded.hiddenIds.includes("c"), true);
  assert.equal(upgraded.hiddenIds.includes("a"), false);
  const shown = deckWorkedWithClients(clients, upgraded.hiddenIds).map((client) => client.name);
  assert.deepEqual(shown, ["Bliss Burn", "New client"]);
});

test("a name switched off is hidden on a new deck and stays in the list", () => {
  const clients: SharedClient[] = [
    { id: "a", name: "Bliss Burn", enabled: true },
    { id: "b", name: "Quiet", enabled: false },
  ];
  const hidden = hiddenIdsForNewDeck(clients);
  assert.deepEqual(hidden, ["b"]);
  assert.deepEqual(
    deckWorkedWithClients(clients, hidden).map((client) => client.name),
    ["Bliss Burn"],
  );
  assert.equal(clients.find((client) => client.id === "b")?.name, "Quiet");
});

test("hiddenIds on a deck hide a name without removing it from the shared list", () => {
  const clients: SharedClient[] = [
    { id: "a", name: "Bliss Burn", enabled: true },
    { id: "b", name: "Kliq Collective", enabled: true },
  ];
  const shown = deckWorkedWithClients(clients, ["b"]);
  assert.deepEqual(shown.map((client) => client.id), ["a"]);
  assert.equal(clients.length, 2);
});
