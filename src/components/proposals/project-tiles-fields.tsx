"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  isTileMatched,
  matchSummary,
  photoCandidates,
  resolveProjectTiles,
  type DeckCatalog,
} from "@/lib/proposal-projects";
import { imageSrc, type ProjectsGridData, type ProjectTile } from "@/lib/proposals";

function move(tiles: ProjectTile[], index: number, dir: -1 | 1) {
  const next = [...tiles];
  const target = index + dir;
  if (target < 0 || target >= next.length) return tiles;
  const [row] = next.splice(index, 1);
  next.splice(target, 0, row!);
  return next;
}

export function ProjectTilesFields({
  data,
  catalog,
  onChange,
}: {
  data: ProjectsGridData;
  catalog: DeckCatalog;
  onChange: (data: ProjectsGridData) => void;
}) {
  return (
    <div className="grid gap-3">
      <label className="grid gap-1 text-sm">
        Heading
        <Input value={data.heading} onChange={(e) => onChange({ ...data, heading: e.target.value })} />
      </label>
      <label className="grid gap-1 text-sm">
        Subline
        <Input value={data.subline} onChange={(e) => onChange({ ...data, subline: e.target.value })} />
      </label>
      <Button
        type="button"
        variant="outline"
        className="min-h-11"
        onClick={() => onChange({ ...data, tiles: resolveProjectTiles(data.tiles, catalog) })}
      >
        Re-resolve from portfolio
      </Button>
      {data.tiles.map((tile, index) => {
        const matched = isTileMatched(tile);
        const src = imageSrc(tile.image);
        const candidates = tile.kind === "photos" ? photoCandidates(tile, catalog.images) : [];
        return (
          <div key={tile.id} className="grid gap-2 rounded-2xl border border-ink/10 p-3">
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                className="min-h-11"
                onClick={() => onChange({ ...data, tiles: move(data.tiles, index, -1) })}
              >
                Move up
              </Button>
              <Button
                type="button"
                variant="outline"
                className="min-h-11"
                onClick={() => onChange({ ...data, tiles: move(data.tiles, index, 1) })}
              >
                Move down
              </Button>
            </div>
            {src ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={src} alt="" className="h-24 w-full rounded-xl object-cover" />
            ) : null}
            {!matched ? (
              <p className="rounded-xl bg-amber-100 px-3 py-2 text-sm text-amber-950">
                Not matched yet: {matchSummary(tile)}
              </p>
            ) : null}
            <label className="grid gap-1 text-sm">
              Title
              <Input
                value={tile.title}
                onChange={(e) => {
                  const tiles = data.tiles.map((row, i) => (i === index ? { ...row, title: e.target.value } : row));
                  onChange({ ...data, tiles });
                }}
              />
            </label>
            <label className="grid gap-1 text-sm">
              Descriptor
              <Input
                value={tile.descriptor}
                onChange={(e) => {
                  const tiles = data.tiles.map((row, i) => (i === index ? { ...row, descriptor: e.target.value } : row));
                  onChange({ ...data, tiles });
                }}
              />
            </label>
            {candidates.length ? (
              <div className="grid gap-2">
                <p className="text-xs text-ink/55">Matching photos</p>
                {candidates.slice(0, 8).map((image) => (
                  <button
                    key={image.src}
                    type="button"
                    className="min-h-11 rounded-xl border border-ink/10 px-3 text-left text-sm"
                    onClick={() => {
                      const tiles = data.tiles.map((row, i) =>
                        i === index ? resolveProjectTiles([{ ...row }], { images: [image], films: catalog.films })[0]! : row,
                      );
                      onChange({ ...data, tiles });
                    }}
                  >
                    {image.client || image.alt || image.location || "Photo"} {image.location ? `· ${image.location}` : ""}
                  </button>
                ))}
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
