"use client";

import { useMemo, useState } from "react";
import { GalleryGrid } from "@/components/gallery";
import { VideoGrid } from "@/components/video-grid";
import type { Film, GalleryImage } from "@/lib/content";
import type { Locale } from "@/i18n/routing";
import { cn } from "@/lib/utils";

function matchesPortfolioFilter(image: GalleryImage, filter: string) {
  if (image.portfolioTabs !== undefined) return image.portfolioTabs.includes(filter);
  if (filter === "all") return image.category !== "portraits" || image.id !== "cover-wide";
  return image.categories.includes(filter) || image.category === filter;
}

export function PortfolioBrowser({
  images,
  films,
  locale,
  filters,
  empty,
  soon,
  labels,
}: {
  images: GalleryImage[];
  films: Film[];
  locale: Locale;
  filters: { id: string; label: string; soon?: boolean }[];
  empty: string;
  soon: string;
  labels: { open: string; close: string; previous: string; next: string; placeholder: string };
}) {
  const [filter, setFilter] = useState("all");
  const visible = useMemo(() => {
    const published = images.filter((image) => !image.placeholder);
    return published.filter((image) => matchesPortfolioFilter(image, filter));
  }, [filter, images]);
  // Films never sat under All. They play only in the sections chosen for them.
  // A film with no sections recorded still plays in Film, which is where it played before.
  const sectionFilms = useMemo(() => {
    if (filter === "all") return [];
    return films.filter((film) => (film.sections ?? ["film"]).includes(filter));
  }, [filter, films]);

  return (
    <div>
      <div className="flex gap-2 overflow-x-auto pb-4" role="tablist">
        {filters.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={filter === item.id}
            onClick={() => setFilter(item.id)}
            className={cn(
              "shrink-0 rounded-full border px-4 py-2 text-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-terracotta/60 hover:text-terracotta-ink active:scale-95",
              filter === item.id ? "border-terracotta bg-terracotta text-white hover:text-white" : "border-ink/15",
            )}
          >
            {item.label}
            {item.soon ? ` · ${soon}` : ""}
          </button>
        ))}
      </div>
      {visible.length ? (
        <div key={filter} className="fx-enter">
          <GalleryGrid images={visible} locale={locale} labels={labels} />
        </div>
      ) : null}
      {sectionFilms.length ? (
        <div className={visible.length ? "mt-10" : undefined}>
          <VideoGrid films={sectionFilms} locale={locale} variant="plain" />
        </div>
      ) : null}
      {!visible.length && !sectionFilms.length ? <p>{empty}</p> : null}
    </div>
  );
}
