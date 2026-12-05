import { redirect } from "next/navigation";
import { AdminHeader } from "@/components/admin-header";
import { DeckDefaultsEditor } from "@/components/proposals/deck-defaults-editor";
import { isAdmin } from "@/lib/admin-auth";
import { loadDeckSources } from "@/lib/proposal-deck-sources";
import { studioCopy } from "@/lib/studio-copy";
import { studioLang } from "@/lib/studio-locale.server";

export const dynamic = "force-dynamic";

export default async function ProposalDefaultsPage() {
  if (!(await isAdmin())) redirect("/admin/login");
  const t = studioCopy(await studioLang());
  const { catalog, defaultProjectTiles } = await loadDeckSources();

  return (
    <main className="studio-page mx-auto max-w-3xl px-4 py-4 md:py-12">
      <AdminHeader current="proposals" title={t.proposals.defaultsTitle} />
      <DeckDefaultsEditor initialTiles={defaultProjectTiles} catalog={catalog} />
    </main>
  );
}
