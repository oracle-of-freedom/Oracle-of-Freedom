import type { Film, GalleryImage } from "@/lib/content";
import type { DeckCatalog } from "@/lib/proposal-projects";

/** Slim catalog for the editor. Credits come from live-public, not gallery.json. */
export function toDeckCatalog(images: GalleryImage[], films: Film[]): DeckCatalog {
  return {
    images: images
      .filter((image) => image.src && !image.placeholder)
      .map((image) => ({
        src: image.src,
        alt: image.alt?.en || "",
        client: image.credit?.client || "",
        location: image.credit?.location || "",
        service: image.credit?.service || "",
      })),
    films: films
      .filter((film) => film.video.url || film.poster.src)
      .map((film) => ({
        url: film.video.url || "",
        posterSrc: film.poster.src || "",
        alt: film.video.label?.en || "",
        client: film.video.credit?.client || "",
        location: film.video.credit?.location || "",
        service: film.video.credit?.service || "",
      })),
  };
}
