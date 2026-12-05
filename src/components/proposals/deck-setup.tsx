"use client";

import { GapFields, ObjectivesFields } from "@/components/proposals/first-email-fields";
import { TiersFields } from "@/components/proposals/tiers-fields";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import type { ActionState } from "@/app/admin/proposals/actions";
import { deckPages, warningAnchor, withClientName } from "@/lib/proposal-deck";
import type { DeckCatalog } from "@/lib/proposal-projects";
import {
  addDaysIso,
  findSection,
  newId,
  type Proposal,
  type ProposalWarning,
} from "@/lib/proposals";

function localIsoDate() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

export function DeckSetup({
  proposal,
  catalog,
  slugDraft,
  onSlugDraft,
  onSuggest,
  slugAction,
  slugPending,
  slugState,
  warnings,
  onChange,
}: {
  proposal: Proposal;
  catalog: DeckCatalog;
  slugDraft: string;
  onSlugDraft: (value: string) => void;
  onSuggest: () => void;
  slugAction: (formData: FormData) => void;
  slugPending: boolean;
  slugState: ActionState;
  warnings: ProposalWarning[];
  onChange: (proposal: Proposal) => void;
}) {
  const version = proposal.deckVersion === "short" ? "short" : "full";
  const pages = deckPages(proposal).length;
  const noticed = findSection(proposal.sections, "noticed");
  const objectives = findSection(proposal.sections, "objectives");
  const plan = findSection(proposal.sections, "plan");
  const tiers = findSection(proposal.sections, "tiers");

  function patch<T extends Proposal["sections"][number]>(section: T) {
    onChange({
      ...proposal,
      sections: proposal.sections.map((row) => (row.id === section.id ? section : row)),
    });
  }

  return (
    <section className="min-w-0 rounded-3xl bg-white/80 p-4 md:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-serif text-2xl">Deck setup</h2>
        <p className="text-sm text-ink/60">{pages} {pages === 1 ? "page" : "pages"}</p>
      </div>
      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Deck length">
        <button
          type="button"
          aria-pressed={version === "full"}
          className={`min-h-11 rounded-full px-4 text-sm ${version === "full" ? "bg-terracotta text-white" : "border border-ink/15"}`}
          onClick={() => onChange({ ...proposal, deckVersion: "full" })}
        >
          10 pages
        </button>
        <button
          type="button"
          aria-pressed={version === "short"}
          className={`min-h-11 rounded-full px-4 text-sm ${version === "short" ? "bg-terracotta text-white" : "border border-ink/15"}`}
          onClick={() => onChange({ ...proposal, deckVersion: "short" })}
        >
          7 pages
        </button>
      </div>

      <div id="deck-client" className="mt-4 grid gap-2">
        <Label>Client name</Label>
        <Input value={proposal.clientName} onChange={(e) => onChange(withClientName(proposal, e.target.value))} />
      </div>

      <div className="mt-4 grid gap-2">
        <Label htmlFor="deck-slug">Proposal link</Label>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-ink/60">oracleoffreedom.com/p/</span>
          <Input
            id="deck-slug"
            value={slugDraft}
            onChange={(e) => onSlugDraft(e.target.value)}
            className="max-w-xs font-mono text-sm"
            autoComplete="off"
            spellCheck={false}
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <form action={slugAction}>
            <input type="hidden" name="id" value={proposal.id} />
            <input type="hidden" name="slug" value={slugDraft} />
            <Button type="submit" size="sm" className="min-h-11" disabled={slugPending || !slugDraft}>
              {slugPending ? "Saving…" : "Save link"}
            </Button>
          </form>
          <Button type="button" size="sm" variant="outline" className="min-h-11" onClick={onSuggest}>
            Suggest
          </Button>
        </div>
        {slugState?.ok === false ? <p className="text-sm text-terracotta-ink">{slugState.error}</p> : null}
        {slugState?.ok === true ? <p className="text-sm text-moss">{slugState.message || "Link saved."}</p> : null}
      </div>

      {noticed ? (
        <div className="mt-5">
          <GapFields gap={noticed.data.gap} onChange={(gap) => patch({ ...noticed, data: { ...noticed.data, gap } })} />
        </div>
      ) : null}

      {objectives ? (
        <div className="mt-5">
          <p className="mb-2 text-xs tracking-[0.16em] text-ember uppercase">Objectives</p>
          <ObjectivesFields
            compact
            data={objectives.data}
            onChange={(data) => patch({ ...objectives, data })}
          />
        </div>
      ) : null}

      {plan ? (
        <div id="deck-scenes" className="mt-5 grid gap-3">
          <p className="text-xs tracking-[0.16em] text-ember uppercase">Shot ideas</p>
          {plan.data.scenes.map((scene, index) => (
            <label key={scene.id} className="grid gap-1 text-sm">
              Scene {index + 1}
              <Input
                value={scene.title}
                onChange={(e) => {
                  const scenes = plan.data.scenes.map((row, i) => (i === index ? { ...row, title: e.target.value } : row));
                  patch({ ...plan, data: { ...plan.data, scenes } });
                }}
              />
            </label>
          ))}
          <div className="flex flex-wrap gap-2">
            {plan.data.scenes.length < 5 ? (
              <Button
                type="button"
                variant="outline"
                className="min-h-11"
                onClick={() =>
                  patch({
                    ...plan,
                    data: {
                      ...plan.data,
                      scenes: [...plan.data.scenes, { id: newId("scene"), title: "", body: "", showBody: false }],
                    },
                  })
                }
              >
                Add scene
              </Button>
            ) : null}
            {plan.data.scenes.length > 3 ? (
              <Button
                type="button"
                variant="outline"
                className="min-h-11"
                onClick={() =>
                  patch({ ...plan, data: { ...plan.data, scenes: plan.data.scenes.slice(0, -1) } })
                }
              >
                Remove last scene
              </Button>
            ) : null}
          </div>
          <label className="grid gap-1 text-sm">
            Dates line
            <Input
              value={plan.data.datesBody}
              onChange={(e) => patch({ ...plan, data: { ...plan.data, datesBody: e.target.value } })}
            />
          </label>
        </div>
      ) : null}

      {tiers ? (
        <div className="mt-5">
          <p className="mb-2 text-xs tracking-[0.16em] text-ember uppercase">Your options</p>
          <TiersFields data={tiers.data} onChange={(data) => patch({ ...tiers, data })} />
        </div>
      ) : null}

      <div id="deck-valid" className="mt-5 grid gap-2">
        <Label>Valid until</Label>
        <Input
          type="date"
          value={proposal.validUntil}
          onChange={(e) => onChange({ ...proposal, validUntil: e.target.value })}
        />
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            className="min-h-11"
            onClick={() => onChange({ ...proposal, validUntil: addDaysIso(localIsoDate(), 14) })}
          >
            Send date plus 14 days
          </Button>
          <Button
            type="button"
            variant="outline"
            className="min-h-11"
            onClick={() => onChange({ ...proposal, validUntil: addDaysIso(localIsoDate(), 30) })}
          >
            Send date plus 30 days
          </Button>
        </div>
      </div>

      <div id="deck-warnings" className="mt-5">
        <p className="text-xs tracking-[0.16em] text-ember uppercase">Before you send</p>
        {warnings.length ? (
          <ul className="mt-2 space-y-1">
            {warnings.map((warning) => (
              <li key={warning.id}>
                <button
                  type="button"
                  className="min-h-11 text-left text-sm text-terracotta-ink underline-offset-2 hover:underline"
                  onClick={() => document.getElementById(warningAnchor(warning.id))?.scrollIntoView({ behavior: "smooth", block: "start" })}
                >
                  {warning.message}
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-moss">Nothing left to fix in this deck.</p>
        )}
      </div>
      <p className="mt-3 text-xs text-ink/45">About, Worked with, Recent projects and the sign-off are already written. Edit them in the blocks below if you need to.</p>
      {catalog.images.length === 0 ? (
        <p className="mt-2 text-xs text-ink/45">Portfolio credits load when the studio store is connected. Recent projects stay unmatched until then.</p>
      ) : null}
    </section>
  );
}
