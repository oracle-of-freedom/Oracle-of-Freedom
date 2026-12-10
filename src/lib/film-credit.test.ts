import assert from "node:assert/strict";
import test from "node:test";
import { AERIAL_FILM_ID, emptyLiveContent, parseLiveContent, storedFilmSections, writeFilmCredit } from "./live-content";
import { emptyPhotoCredit, filmCaptionView, formatPhotoCreditLine } from "./photo-credit";

const posterId = "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa";
const photoMediaId = "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb";

const photoCredit = {
  location: "Ericeira",
  client: "Nova",
  service: "portraits" as const,
};

function storedFilm(extra: Record<string, unknown> = {}) {
  return {
    id: "videolive1",
    createdAt: "2026-01-01T00:00:00.000Z",
    platform: "youtube",
    url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    youtubeId: "dQw4w9WgXcQ",
    posterMediaId: posterId,
    posterWidth: 1280,
    posterHeight: 720,
    caption: { en: "Festival aftermovie", es: "Aftermovie de festival", pt: "Aftermovie de festival" },
    pages: ["portfolio"],
    first: false,
    ...extra,
  };
}

function storedPhoto() {
  return {
    id: "photolive1",
    createdAt: "2026-01-01T00:00:00.000Z",
    mediaId: photoMediaId,
    width: 1000,
    height: 800,
    blur: "",
    pages: ["portfolio"],
    tabs: ["festivals"],
    first: false,
    alt: { en: "A dancer", es: "", pt: "" },
    credit: photoCredit,
  };
}

test("older films with no caption fields stay empty and keep photo captions", () => {
  const content = parseLiveContent({
    photos: [storedPhoto()],
    videos: [storedFilm()],
    videoTweaks: {
      "ig-2": {
        pages: ["festivals"],
        caption: { en: "Fire reel", es: "", pt: "" },
        hidden: false,
        first: true,
      },
    },
  });

  assert.deepEqual(content.videos[0]?.credit, emptyPhotoCredit());
  assert.equal(content.videos[0]?.caption.en, "Festival aftermovie");
  assert.deepEqual(content.videoTweaks["ig-2"]?.credit, emptyPhotoCredit());
  assert.equal(content.videoTweaks["ig-2"]?.caption.en, "Fire reel");
  assert.deepEqual(content.videoTweaks["ig-2"]?.pages, ["festivals"]);
  assert.deepEqual(content.videoTweaks["ig-2"]?.tabs, []);
  assert.equal(content.videoTweaks["ig-2"]?.first, true);
  assert.deepEqual(content.videos[0]?.tabs, ["film"]);
  assert.deepEqual(content.photos[0]?.credit, photoCredit);
  assert.equal(filmCaptionView("Festival aftermovie", content.videos[0]?.credit, "en").kind, "label");
});

test("saving one film caption leaves every photo caption untouched", () => {
  const content = parseLiveContent({
    photos: [storedPhoto()],
    videos: [storedFilm(), storedFilm({ id: "videolive2" })],
  });
  const photosBefore = JSON.stringify(content.photos);
  const credit = {
    location: "Rewild Festival, Portugal",
    client: "Rewild",
    service: "festivals" as const,
  };

  assert.equal(
    writeFilmCredit(content, "videolive1", credit, {
      bundled: false,
      defaultPages: ["portfolio", "festivals", "experiences"],
    }),
    true,
  );

  assert.deepEqual(content.videos[0]?.credit, credit);
  assert.deepEqual(content.videos[1]?.credit, emptyPhotoCredit());
  assert.equal(JSON.stringify(content.photos), photosBefore);
  assert.equal(
    formatPhotoCreditLine(content.videos[0]?.credit, "en"),
    "Rewild Festival, Portugal · for Rewild · Festival photography",
  );
  assert.equal(
    formatPhotoCreditLine(content.videos[0]?.credit, "es"),
    "Rewild Festival, Portugal · para Rewild · Fotografía de festivales",
  );
  assert.equal(
    formatPhotoCreditLine(content.videos[0]?.credit, "pt"),
    "Rewild Festival, Portugal · para Rewild · Fotografia de festivais",
  );
  const shown = filmCaptionView("Festival aftermovie", content.videos[0]?.credit, "en");
  assert.equal(shown.kind, "credit");
  if (shown.kind === "credit") {
    assert.equal(shown.label, "Festival aftermovie");
    assert.equal(shown.creditLine, "Rewild Festival, Portugal · for Rewild · Festival photography");
  }
});

test("saving a caption on a film that ships with the site keeps its placement", () => {
  const content = emptyLiveContent();
  content.videoTweaks["ig-2"] = {
    pages: ["experiences"],
    tabs: [],
    caption: { en: "Named film", es: "Película", pt: "Filme" },
    hidden: false,
    first: true,
    credit: emptyPhotoCredit(),
  };
  const credit = { location: "Lisbon", client: "", service: "elopements" as const };

  assert.equal(
    writeFilmCredit(content, "ig-2", credit, {
      bundled: true,
      defaultPages: ["portfolio", "festivals", "experiences"],
    }),
    true,
  );

  assert.deepEqual(content.videoTweaks["ig-2"]?.pages, ["experiences"]);
  assert.deepEqual(content.videoTweaks["ig-2"]?.tabs, []);
  assert.deepEqual(content.videoTweaks["ig-2"]?.caption, { en: "Named film", es: "Película", pt: "Filme" });
  assert.equal(content.videoTweaks["ig-2"]?.first, true);
  assert.equal(content.videoTweaks["ig-2"]?.hidden, false);
  assert.deepEqual(content.videoTweaks["ig-2"]?.credit, credit);
  assert.equal(formatPhotoCreditLine(credit, "pt"), "Lisbon · Fotografia de elopements");
});

test("a first caption on a built-in film uses the built-in pages and a blank written line", () => {
  const content = emptyLiveContent();
  const defaults = ["portfolio", "festivals", "experiences"];
  assert.equal(
    writeFilmCredit(content, "ig-1", emptyPhotoCredit(), { bundled: true, defaultPages: defaults }),
    true,
  );
  assert.deepEqual(content.videoTweaks["ig-1"]?.pages, defaults);
  assert.deepEqual(content.videoTweaks["ig-1"]?.tabs, ["film"]);
  assert.deepEqual(content.videoTweaks["ig-1"]?.caption, { en: "", es: "", pt: "" });
  assert.equal(content.videoTweaks["ig-1"]?.hidden, false);
  assert.deepEqual(content.photos, []);
});

test("a missing studio film is not created by a caption save", () => {
  const content = emptyLiveContent();
  assert.equal(
    writeFilmCredit(content, "missing01", { location: "Porto", client: "", service: "" }, {
      bundled: false,
      defaultPages: ["portfolio"],
    }),
    false,
  );
  assert.equal(content.videos.length, 0);
  assert.deepEqual(content.videoTweaks, {});
});

test("a film with no sections stored still plays in the Film filter", () => {
  assert.deepEqual(storedFilmSections(["portfolio"], undefined, false), ["film"]);
  assert.deepEqual(storedFilmSections(["festivals"], undefined, false), []);
  assert.deepEqual(storedFilmSections(["portfolio", "places"], ["aerial"], true), ["aerial"]);
  assert.deepEqual(storedFilmSections(["portfolio"], [], true), []);
});

test("an aerial film can sit on Places and the aerial section without the Film filter", () => {
  const content = parseLiveContent({
    videos: [
      storedFilm({
        id: "ea946c3c-9c98-40f9-8b30-7c9675c9a80d",
        createdAt: "2026-12-10T20:46:44.621Z",
        platform: "instagram",
        url: "https://www.instagram.com/reel/DgxzWfDB-oX/",
        embedUrl: "https://www.instagram.com/reel/DgxzWfDB-oX/embed/",
        caption: { en: "Aerial film", es: "", pt: "" },
        pages: ["places", "portfolio"],
        tabs: ["aerial"],
        credit: { location: "Portugal", client: "", service: "places" },
      }),
    ],
  });
  const film = content.videos[0];
  assert.deepEqual(film?.pages, ["portfolio", "places"]);
  assert.deepEqual(film?.tabs, ["aerial"]);
  assert.equal(film?.tabs.includes("film"), false);
  assert.equal(film?.caption.en, "Aerial film");
});

test("the 10 Dec 2026 aerial film moves to Places and Aerial while it still has its original placement", () => {
  const content = parseLiveContent({
    videos: [
      storedFilm({
        id: AERIAL_FILM_ID,
        pages: ["portfolio"],
        caption: { en: "Aerial film", es: "", pt: "" },
      }),
    ],
  });
  assert.deepEqual(content.videos[0]?.pages, ["portfolio", "places"]);
  assert.deepEqual(content.videos[0]?.tabs, ["aerial"]);

  const chosen = parseLiveContent({
    videos: [storedFilm({ id: AERIAL_FILM_ID, pages: ["festivals"], tabs: ["film"] })],
  });
  assert.deepEqual(chosen.videos[0]?.pages, ["festivals"]);
  assert.deepEqual(chosen.videos[0]?.tabs, ["film"]);
});

test("film caption fields strip dashes and drop an unknown service", () => {
  const content = parseLiveContent({
    videos: [
      storedFilm({
        credit: { location: "Bliss Burn—Portugal", client: "Bliss–Burn", service: "weddings" },
      }),
    ],
  });
  assert.equal(content.videos[0]?.credit.location, "Bliss Burn, Portugal");
  assert.equal(content.videos[0]?.credit.client, "Bliss, Burn");
  assert.equal(content.videos[0]?.credit.service, "");
  assert.equal(filmCaptionView("", content.videos[0]?.credit, "es").kind, "credit");
});
