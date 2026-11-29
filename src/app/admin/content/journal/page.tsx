import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminHeader } from "@/components/admin-header";
import { JournalManager } from "@/components/admin-content/journal-manager";
import { isAdmin } from "@/lib/admin-auth";
import { mergedJournalPosts } from "@/lib/journal-live";
import { readLiveJournal } from "@/lib/journal-live-store";
import { storageMode } from "@/lib/store";
import { studioCopy } from "@/lib/studio-copy";
import { studioLang } from "@/lib/studio-locale.server";

export const dynamic = "force-dynamic";

export default async function JournalContentPage() {
  if (!(await isAdmin())) redirect("/admin/login");
  const t = studioCopy(await studioLang());
  const posts = mergedJournalPosts(await readLiveJournal().catch(() => []))
    .sort((a, b) => b.date.localeCompare(a.date) || b.updatedAt.localeCompare(a.updatedAt));

  return (
    <main className="studio-page mx-auto max-w-4xl px-4 py-4 md:py-12">
      <AdminHeader current="journal" title={t.content.journal.title} />
      <p className="mt-3">
        <Link href="/admin/content" className="text-sm underline underline-offset-4">
          {t.content.back}
        </Link>
      </p>
      <div className="mt-6">
        <JournalManager posts={posts} mode={storageMode()} />
      </div>
    </main>
  );
}
