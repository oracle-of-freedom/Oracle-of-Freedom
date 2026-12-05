import type { Film, GalleryImage } from "@/lib/content";
import { getFilms, getPortfolioImages, getWorkedWith } from "@/lib/live-public";
import { buildProjectCatalog, type SharedClient } from "@/lib/proposal-project-catalog";
import { readDeckDefaults } from "@/lib/proposal-store";

export async function loadDeckSources() {
  const [images, films, workedWith, defaultProjectTiles] = await Promise.all([
    getPortfolioImages().catch(() => [] as GalleryImage[]),
    getFilms("portfolio").catch(() => [] as Film[]),
    getWorkedWith().catch(() => null),
    readDeckDefaults().catch(() => []),
  ]);
  const catalog = buildProjectCatalog(
    images.map((image) => ({
      id: image.id,
      src: image.src,
      alt: image.alt?.en || "",
      credit: image.credit,
      placeholder: image.placeholder,
    })),
    films.map((film) => ({
      id: film.video.id,
      url: film.video.url,
      posterSrc: film.poster.src,
      caption: film.video.label?.en || "",
      credit: film.video.credit,
    })),
  );
  const workedWithClients: SharedClient[] = (workedWith?.clients || []).map((client) => ({
    id: client.id,
    name: client.name,
    ...(client.url ? { url: client.url } : {}),
    ...(client.logoSrc ? { logoSrc: client.logoSrc } : {}),
    enabled: client.enabled,
  }));
  return { catalog, workedWithClients, defaultProjectTiles };
}
