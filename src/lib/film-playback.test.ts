import assert from "node:assert/strict";
import test from "node:test";
import { filmPlayback, instagramPostUrl } from "./film-playback";

const aerial = "https://www.instagram.com/reel/DgxzWfDB-oX/";

test("reel and post links become the post, including embed paths", () => {
  assert.equal(instagramPostUrl(aerial), aerial);
  assert.equal(instagramPostUrl("https://www.instagram.com/reel/DgxzWfDB-oX/embed/"), aerial);
  assert.equal(instagramPostUrl("https://www.instagram.com/reel/DgxzWfDB-oX/embed/?cr=1"), aerial);
  assert.equal(instagramPostUrl("https://instagram.com/p/DYfToHuh_bu"), "https://www.instagram.com/p/DYfToHuh_bu/");
  assert.equal(
    instagramPostUrl("https://m.instagram.com/reels/DN5gtBOCIH7/?igsh=abc"),
    "https://www.instagram.com/reel/DN5gtBOCIH7/",
  );
  assert.equal(instagramPostUrl("https://www.instagram.com/tv/AbCdEfGhIjK/embed/"), "https://www.instagram.com/tv/AbCdEfGhIjK/");
  assert.equal(instagramPostUrl("https://www.youtube.com/watch?v=eSWG_FdrtlM"), null);
  assert.equal(instagramPostUrl("not a url"), null);
});

test("an Instagram film with an embed URL opens the post and does not embed", () => {
  const playback = filmPlayback({
    platform: "instagram",
    url: aerial,
    embedUrl: "https://www.instagram.com/reel/DgxzWfDB-oX/embed/",
  });
  assert.deepEqual(playback, { kind: "link", href: aerial, instagram: true });
});

test("an Instagram film with only the embed path still opens the post", () => {
  const playback = filmPlayback({
    platform: "instagram",
    url: "https://www.instagram.com/reel/DgxzWfDB-oX/embed/",
  });
  assert.deepEqual(playback, { kind: "link", href: aerial, instagram: true });
});

test("YouTube still embeds from youtube-nocookie and uploaded films stay on the page", () => {
  assert.deepEqual(
    filmPlayback({
      platform: "youtube",
      url: "https://www.youtube.com/watch?v=eSWG_FdrtlM",
      youtubeId: "eSWG_FdrtlM",
    }),
    {
      kind: "embed",
      src: "https://www.youtube-nocookie.com/embed/eSWG_FdrtlM?autoplay=1",
    },
  );
  assert.deepEqual(
    filmPlayback({
      platform: "file",
      url: "/api/media/aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa",
      embedUrl: "https://www.instagram.com/reel/DgxzWfDB-oX/embed/",
    }),
    { kind: "file" },
  );
});
