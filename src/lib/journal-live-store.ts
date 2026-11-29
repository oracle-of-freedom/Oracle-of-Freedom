import { promises as fs } from "node:fs";
import path from "node:path";
import { parseLiveJournal, type LiveJournalPost } from "@/lib/journal-live";
import { storageMode } from "@/lib/store";

const BLOB_PATH = "site/journal-posts.json";
const LOCAL_PATH = path.join(process.cwd(), "data", "journal-posts.json");

async function readBlob(): Promise<LiveJournalPost[] | null> {
  const { get } = await import("@vercel/blob");
  const result = await get(BLOB_PATH, { access: "private", useCache: false });
  if (!result || result.statusCode !== 200 || !result.stream) return null;
  return parseLiveJournal(JSON.parse(await new Response(result.stream).text()));
}

async function readLocal(): Promise<LiveJournalPost[] | null> {
  try {
    return parseLiveJournal(JSON.parse(await fs.readFile(LOCAL_PATH, "utf8")));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}

export async function readLiveJournal(): Promise<LiveJournalPost[]> {
  const mode = storageMode();
  if (mode === "readonly") return [];
  const saved = mode === "blob" ? await readBlob() : await readLocal();
  return saved ?? [];
}

export async function writeLiveJournal(posts: LiveJournalPost[]) {
  const mode = storageMode();
  if (mode === "readonly") {
    throw new Error("Connect Vercel Blob before saving journal posts.");
  }
  const json = JSON.stringify(posts, null, 2);
  if (mode === "blob") {
    const { put } = await import("@vercel/blob");
    await put(BLOB_PATH, json, {
      access: "private",
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: "application/json",
      cacheControlMaxAge: 60,
    });
    return;
  }
  await fs.mkdir(path.dirname(LOCAL_PATH), { recursive: true });
  await fs.writeFile(LOCAL_PATH, json, "utf8");
}
