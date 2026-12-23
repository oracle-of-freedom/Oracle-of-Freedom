import test from "node:test";
import assert from "node:assert/strict";
import {
  contentLocales,
  hasLocaleContent,
  hasSlugConflict,
  homepageJournalPosts,
  inquiryServiceForJournal,
  isRetreatJournalPost,
  publishedJournalPosts,
  splitJournalIntro,
  stripDashPunctuation,
  type JournalPostEntry,
} from "@/lib/journal-live";

const base: JournalPostEntry = {
  id: "a",
  builtIn: false,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
  date: "2026-01-01",
  status: "published",
  service: "portraits",
  servicePath: "/portraits-engagement",
  slugs: { en: "a-en", es: "a-es", pt: "a-pt" },
  title: { en: "One", es: "Uno", pt: "Um" },
  description: { en: "desc", es: "desc", pt: "desc" },
  keywords: { en: "", es: "", pt: "" },
  body: { en: "Body", es: "Cuerpo", pt: "Corpo" },
  coverAlt: { en: "", es: "", pt: "" },
};

test("draft posts are hidden from published list", () => {
  const draft: JournalPostEntry = { ...base, id: "b", status: "draft" };
  const list = publishedJournalPosts([base, draft]);
  assert.equal(list.length, 1);
  assert.equal(list[0].id, "a");
});

test("missing locale title or body is hidden for that locale", () => {
  const post: JournalPostEntry = { ...base, title: { ...base.title, es: "" }, slugs: { ...base.slugs, pt: "" } };
  assert.equal(hasLocaleContent(post, "en"), true);
  assert.equal(hasLocaleContent(post, "es"), false);
  assert.deepEqual(contentLocales(post), ["en"]);
});

test("slug uniqueness checks all locales", () => {
  const posts: JournalPostEntry[] = [base];
  assert.equal(
    hasSlugConflict(posts, undefined, { en: "new", es: "a-es", pt: "novo" }),
    true,
  );
  assert.equal(
    hasSlugConflict(posts, undefined, { en: "new", es: "nuevo", pt: "novo" }),
    false,
  );
});

test("em dashes are converted to commas", () => {
  assert.equal(stripDashPunctuation("hello — world"), "hello , world");
  assert.equal(stripDashPunctuation("a – b"), "a , b");
});

test("journal paragraphs keep their line breaks", () => {
  assert.equal(stripDashPunctuation("## Light\n\n**Bold** line"), "## Light\n\n**Bold** line");
});

test("inquiry preselect follows the related service in every locale", () => {
  assert.equal(inquiryServiceForJournal("portraits"), "portraits");
  assert.equal(inquiryServiceForJournal("elopements"), "elopement");
  assert.equal(inquiryServiceForJournal("retreats"), "retreat");
  assert.equal(inquiryServiceForJournal("festivals"), "festival");
  assert.equal(inquiryServiceForJournal("places"), "place");
  assert.equal(inquiryServiceForJournal("experiences"), undefined);
  assert.equal(inquiryServiceForJournal(undefined), undefined);
  assert.equal(inquiryServiceForJournal(""), undefined);
});

test("retreat journal post is recognised by id or slug", () => {
  assert.equal(isRetreatJournalPost({ id: "retreat", slugs: { en: "other", es: "", pt: "" } }), true);
  assert.equal(
    isRetreatJournalPost({
      id: "cms-copy",
      slugs: { en: "photograph-your-retreat", es: "fotografiar-tu-retiro", pt: "fotografar-o-teu-retiro" },
    }),
    true,
  );
  assert.equal(isRetreatJournalPost(base), false);
});

test("journal intro splits after the first paragraph", () => {
  const split = splitJournalIntro("People book a retreat on a feeling.\n\n## A shot list\n\nThe space.");
  assert.equal(split.intro, "People book a retreat on a feeling.");
  assert.equal(split.rest, "## A shot list\n\nThe space.");
});

test("homepage shows at most three newest posts", () => {
  const list: JournalPostEntry[] = [
    { ...base, id: "1", date: "2026-01-01", updatedAt: "2026-01-01T00:00:00.000Z", slugs: { en: "1", es: "1", pt: "1" } },
    { ...base, id: "2", date: "2026-01-02", updatedAt: "2026-01-02T00:00:00.000Z", slugs: { en: "2", es: "2", pt: "2" } },
    { ...base, id: "3", date: "2026-01-03", updatedAt: "2026-01-03T00:00:00.000Z", slugs: { en: "3", es: "3", pt: "3" } },
    { ...base, id: "4", date: "2026-01-04", updatedAt: "2026-01-04T00:00:00.000Z", slugs: { en: "4", es: "4", pt: "4" } },
  ];
  const top = homepageJournalPosts(list, "en");
  assert.equal(top.length, 3);
  assert.deepEqual(top.map((item) => item.id), ["4", "3", "2"]);
});
