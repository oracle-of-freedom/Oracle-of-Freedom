import { notFound, redirect } from "next/navigation";
import { AdminHeader } from "@/components/admin-header";
import { ProposalEditor } from "@/components/proposals/proposal-editor";
import { isAdmin } from "@/lib/admin-auth";
import { readLiveContent } from "@/lib/live-content-store";
import { bundledReviews, getFilms, getPortfolioImages } from "@/lib/live-public";
import { toDeckCatalog } from "@/lib/proposal-catalog";
import { loadDeckSources } from "@/lib/proposal-deck-sources";
import { listProposalStudioReviews } from "@/lib/proposal-reviews";
import { getProposal, readProposals } from "@/lib/proposal-store";
import { collectedProposalSlugs, proposalBaseUrl } from "@/lib/proposals";
import { studioCopy } from "@/lib/studio-copy";
import { studioLang } from "@/lib/studio-locale.server";

export const dynamic = "force-dynamic";

export default async function ProposalEditPage({ params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) redirect("/admin/login");
  const { id } = await params;
  const proposal = await getProposal(id);
  if (!proposal) notFound();

  const lang = await studioLang();
  const t = studioCopy(lang);
  const live = await readLiveContent().catch(() => null);
  const reviews = listProposalStudioReviews(live, bundledReviews(), lang);
  const films = await getFilms("portfolio").catch(() => []);
  const images = await getPortfolioImages().catch(() => []);
  const catalog = toDeckCatalog(images, films);
  const sources = await loadDeckSources();
  const takenSlugs = [...collectedProposalSlugs(await readProposals(), proposal.id)];

  return (
    <main className="studio-page px-4 pt-3 lg:px-6 lg:!pb-0">
      <div className="mx-auto w-full max-w-[1600px]">
        <AdminHeader current="proposals" title={t.proposals.editTitle} />
      </div>
      <div className="mx-auto mt-3 w-full max-w-[1600px]">
        <ProposalEditor
          initial={proposal}
          origin={proposalBaseUrl()}
          reviews={reviews}
          films={films}
          takenSlugs={takenSlugs}
          catalog={catalog}
          projectCatalog={sources.catalog}
          workedWithClients={sources.workedWithClients}
          defaultProjectTiles={sources.defaultProjectTiles}
        />
      </div>
    </main>
  );
}
