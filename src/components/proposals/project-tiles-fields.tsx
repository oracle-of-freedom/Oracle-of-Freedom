"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  groupCatalog,
  resolveStoredTile,
  searchCatalog,
  type ProjectCatalogItem,
} from "@/lib/proposal-project-catalog";
import { collectDeckImageSrcs } from "@/lib/proposal-projects";
import { newId, type ProjectTile, type ProposalSection } from "@/lib/proposals";

function move(tiles: ProjectTile[], index: number, dir: -1 | 1) {
  const next = [...tiles];
  const target = index + dir;
  if (target < 0 || target >= next.length) return tiles;
  const [row] = next.splice(index, 1);
  next.splice(target, 0, row!);
  return next;
}

export function ProjectTilesFields({
  tiles,
  catalog,
  deckSections = [],
  sectionId,
  onChange,
}: {
  tiles: ProjectTile[];
  catalog: ProjectCatalogItem[];
  deckSections?: ProposalSection[];
  sectionId?: string;
  onChange: (tiles: ProjectTile[]) => void;
}) {
  const [query, setQuery] = useState("");
  const [blocked, setBlocked] = useState("");
  const usedSrcs = useMemo(() => collectDeckImageSrcs(deckSections, sectionId), [deckSections, sectionId]);
  const usedSourceIds = new Set(
    tiles.flatMap((tile) => {
      const resolved = resolveStoredTile(tile, catalog);
      if (resolved.matched && resolved.sourceId) return [resolved.sourceId];
      return tile.sourceId ? [tile.sourceId] : [];
    }),
  );
  const results = searchCatalog(catalog, query);
  const groups = groupCatalog(results);

  function addItem(item: ProjectCatalogItem) {
    if (usedSourceIds.has(item.id)) return;
    if (item.imageSrc && usedSrcs.has(item.imageSrc)) {
      setBlocked("Already used on this deck.");
      return;
    }
    setBlocked("");
    onChange([
      ...tiles,
      {
        id: newId("tile"),
        sourceId: item.id,
        kind: item.kind,
        title: "",
        descriptor: "",
        image: null,
        href: "",
        match: {},
      },
    ]);
  }

  return (
    <div className="grid min-w-0 gap-4">
      {tiles.map((tile, index) => {
        const resolved = resolveStoredTile(tile, catalog);
        return (
          <div key={tile.id} className="grid gap-2 rounded-2xl border border-ink/10 p-3">
            <div className="flex flex-wrap gap-2">
              <Button type="button" variant="outline" className="min-h-11" onClick={() => onChange(move(tiles, index, -1))}>
                Move up
              </Button>
              <Button type="button" variant="outline" className="min-h-11" onClick={() => onChange(move(tiles, index, 1))}>
                Move down
              </Button>
              <Button
                type="button"
                variant="outline"
                className="min-h-11"
                onClick={() => onChange(tiles.filter((row) => row.id !== tile.id))}
              >
                Remove
              </Button>
            </div>
            {resolved.matched && resolved.imageSrc ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={resolved.imageSrc} alt="" className="h-24 w-full rounded-xl object-cover" />
            ) : null}
            {!resolved.matched ? (
              <p className="rounded-xl bg-amber-100 px-3 py-2 text-sm text-amber-950">
                Not matched yet: {tile.titleOverride || tile.title || tile.sourceId || "this tile"}
              </p>
            ) : (
              <p className="text-sm text-ink/70">{resolved.title}</p>
            )}
            <label className="grid gap-1 text-sm">
              Title override
              <Input
                value={tile.titleOverride || ""}
                placeholder="Leave blank to use the live title"
                onChange={(event) =>
                  onChange(
                    tiles.map((row) =>
                      row.id === tile.id
                        ? { ...row, titleOverride: event.target.value, title: event.target.value }
                        : row,
                    ),
                  )
                }
              />
            </label>
          </div>
        );
      })}

      <div className="grid min-w-0 gap-2">
        <label className="grid gap-1 text-sm">
          Search labelled photos and films
          <Input value={query} onChange={(event) => setQuery(event.target.value)} />
        </label>
        {blocked ? <p className="text-sm text-ember">{blocked}</p> : null}
        {!results.length ? (
          <p className="text-sm text-ink/60">Label a photo or film in Content, Photos or Content, Videos to see it here.</p>
        ) : null}
        {groups.map((group) => (
          <div key={group.name} className="grid gap-2">
            <p className="text-xs tracking-[0.16em] text-ember uppercase">{group.name}</p>
            {group.items.map((item) => {
              const used = usedSourceIds.has(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={used}
                  className="flex min-h-11 items-center gap-3 rounded-xl border border-ink/10 px-2 py-1 text-left disabled:opacity-50"
                  onClick={() => addItem(item)}
                >
                  {item.imageSrc ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={item.imageSrc} alt="" className="h-11 w-11 rounded-lg object-cover" />
                  ) : (
                    <span className="h-11 w-11 rounded-lg bg-sand" />
                  )}
                  <span className="min-w-0">
                    <span className="block text-sm">{item.title}</span>
                    {item.descriptor ? <span className="block text-xs text-ink/55">{item.descriptor}</span> : null}
                    {used ? <span className="block text-xs text-ink/45">Already in this deck</span> : null}
                  </span>
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
