import { unstable_cache } from "next/cache";
import { cache } from "react";
import type { Locale } from "@/i18n/routing";
import {
  hasLocaleContent,
  mergedJournalPosts,
  publishedJournalPosts,
  type JournalPostEntry,
  type JournalServiceId,
} from "@/lib/journal-live";
import { readLiveJournal } from "@/lib/journal-live-store";

async function loadAllJournalPosts(): Promise<JournalPostEntry[]> {
  try {
    return mergedJournalPosts(await readLiveJournal());
  } catch (error) {
    console.error("[journal] using built in posts only", error);
    return mergedJournalPosts([]);
  }
}

const cachedAllPosts = unstable_cache(loadAllJournalPosts, ["journal-posts"], {
  tags: ["journal-posts"],
});

export const getAllJournalPosts = cache(async () => cachedAllPosts());

export async function getPublishedJournalPosts(locale?: Locale) {
  const posts = publishedJournalPosts(await getAllJournalPosts());
  if (!locale) return posts;
  return posts.filter((post) => hasLocaleContent(post, locale));
}

export async function getJournalPostBySlug(locale: Locale, slug: string) {
  const posts = await getPublishedJournalPosts(locale);
  return posts.find((post) => post.slugs[locale] === slug);
}

export async function getJournalPostsForService(locale: Locale, service: JournalServiceId) {
  const posts = await getPublishedJournalPosts(locale);
  return posts.filter((post) => post.service === service);
}
