import { isPhotoServiceId, photoServiceLabel } from "@/lib/photo-credit";

/** Plain portfolio URL. The portfolio page filters with buttons, not links. */
export const DECK_PORTFOLIO_URL = "https://oracleoffreedom.com/portfolio";

export const QUICK_FILL_SERVICES = [
  { id: "retreats", label: "Retreats" },
  { id: "festivals", label: "Festivals" },
  { id: "portraits", label: "Portraits" },
] as const;

export type QuickFillService = (typeof QUICK_FILL_SERVICES)[number]["id"];

export type DeckPortfolioImage = {
  src: string;
  alt: string;
  client: string;
  location: string;
  service: string;
};

export type DeckFilm = {
  url: string;
  posterSrc: string;
  alt: string;
  client: string;
  location: string;
  service: string;
};

export type DeckCatalog = {
  images: DeckPortfolioImage[];
  films: DeckFilm[];
};

export type ProjectMatch = {
  client?: string;
  service?: string;
  url?: string;
};

export type ProjectTileInput = {
  id: string;
  kind: "photos" | "film";
  title: string;
  descriptor: string;
  href: string;
  image: { src?: string; alt?: string; mediaId?: string } | null;
  match: ProjectMatch;
};

export const DEFAULT_PROJECT_TILES: {
  kind: "photos" | "film";
  title: string;
  href: string;
  match: ProjectMatch;
}[] = [
  {
    kind: "photos",
    title: "Rewild Festival photography",
    href: DECK_PORTFOLIO_URL,
    match: { client: "Rewild", service: "festivals" },
  },
  {
    kind: "film",
    title: "Bliss Burn festival aftermovie",
    href: "https://www.instagram.com/p/DZV1Sx6M3EJ/",
    match: { url: "https://www.instagram.com/p/DZV1Sx6M3EJ/" },
  },
  {
    kind: "photos",
    title: "Bliss Burn festival photography",
    href: DECK_PORTFOLIO_URL,
    match: { client: "Bliss Burn", service: "festivals" },
  },
  {
    kind: "film",
    title: "Bliss Burn fire & performer reel",
    href: "https://www.instagram.com/p/DYfToHuh_bu/",
    match: { url: "https://www.instagram.com/p/DYfToHuh_bu/" },
  },
  {
    kind: "photos",
    title: "Bliss Burn retreat photography",
    href: DECK_PORTFOLIO_URL,
    match: { client: "Bliss Burn", service: "retreats" },
  },
  {
    kind: "film",
    title: "Envision Festival aftermovie",
    href: "https://www.instagram.com/p/DVq-Kd2FfV2/",
    match: { url: "https://www.instagram.com/p/DVq-Kd2FfV2/" },
  },
  {
    kind: "film",
    title: "Creed music video",
    href: "https://www.youtube.com/watch?v=eSWG_FdrtlM",
    match: { url: "https://www.youtube.com/watch?v=eSWG_FdrtlM" },
  },
  {
    kind: "photos",
    title: "Envision Festival photography",
    href: DECK_PORTFOLIO_URL,
    match: { client: "Envision", service: "festivals" },
  },
];

export function isTileMatched(tile: { image: { src?: string; mediaId?: string } | null; sourceId?: string }) {
  if (tile.sourceId) return true;
  return Boolean(tile.image && (tile.image.src || tile.image.mediaId));
}

export function matchSummary(tile: { title: string; kind: string; match: ProjectMatch }) {
  if (tile.kind === "film" && tile.match.url) return tile.match.url;
  const parts: string[] = [];
  if (tile.match.client) parts.push(`client ${tile.match.client}`);
  if (tile.match.service) parts.push(`service ${tile.match.service}`);
  return parts.join(", ") || tile.title;
}

export function sameMediaUrl(a: string, b: string) {
  const left = a.trim();
  const right = b.trim();
  if (!left || !right) return false;
  const norm = (value: string) => value.replace(/\/+$/, "").toLowerCase();
  if (norm(left) === norm(right)) return true;
  const ig = (value: string) => value.match(/instagram\.com\/(?:p|reel)\/([^/?#]+)/i)?.[1]?.toLowerCase() || "";
  if (ig(left) && ig(left) === ig(right)) return true;
  const yt = (value: string) => {
    try {
      const url = new URL(value);
      if (url.hostname.includes("youtu.be")) return url.pathname.replace(/^\//, "").split("/")[0]?.toLowerCase() || "";
      return url.searchParams.get("v")?.toLowerCase() || "";
    } catch {
      return "";
    }
  };
  const ya = yt(left);
  const yb = yt(right);
  return Boolean(ya && ya === yb);
}

function clientHits(creditClient: string, needle?: string) {
  const n = needle?.trim().toLowerCase();
  if (!n) return false;
  return creditClient.toLowerCase().includes(n);
}

function composedTitle(client: string, service: string) {
  const name = client.trim();
  if (!name || !isPhotoServiceId(service)) return "";
  return `${name} ${photoServiceLabel(service, "en")}`;
}

export function photoCandidates(tile: { match: ProjectMatch }, images: DeckPortfolioImage[]) {
  return images.filter(
    (image) =>
      image.src &&
      clientHits(image.client, tile.match.client) &&
      Boolean(tile.match.service) &&
      image.service === tile.match.service,
  );
}

export function filmCandidates(tile: { match: ProjectMatch }, films: DeckFilm[]) {
  const url = tile.match.url?.trim();
  if (!url) return [];
  return films.filter((film) => film.url && sameMediaUrl(film.url, url));
}

export function resolveProjectTile<T extends ProjectTileInput>(tile: T, catalog: DeckCatalog): T {
  if (tile.kind === "photos") {
    const hit = photoCandidates(tile, catalog.images)[0];
    if (!hit) return { ...tile, image: null };
    const title = composedTitle(hit.client, hit.service) || tile.title;
    return {
      ...tile,
      title,
      descriptor: hit.location.trim() || tile.descriptor,
      href: DECK_PORTFOLIO_URL,
      image: { src: hit.src, alt: hit.alt.trim() || title },
    };
  }
  const hit = filmCandidates(tile, catalog.films)[0];
  if (!hit) return { ...tile, image: null };
  const title = composedTitle(hit.client, hit.service) || tile.title;
  return {
    ...tile,
    title,
    descriptor: hit.location.trim() || tile.descriptor,
    href: tile.href || hit.url,
    image: hit.posterSrc ? { src: hit.posterSrc, alt: hit.alt.trim() || title } : null,
  };
}

export function resolveProjectTiles<T extends ProjectTileInput>(tiles: T[], catalog: DeckCatalog): T[] {
  return tiles.map((tile) => resolveProjectTile(tile, catalog));
}

export type QuickFillImage = { src: string; alt: string; caption?: string };

/** Up to 8 images for one service, skipping srcs already used elsewhere in the deck. */
export function quickFillImages(
  service: QuickFillService,
  images: DeckPortfolioImage[],
  usedSrcs: Set<string>,
  limit = 8,
): QuickFillImage[] {
  const picked: QuickFillImage[] = [];
  const seen = new Set(usedSrcs);
  for (const image of images) {
    if (picked.length >= limit) break;
    if (!image.src || image.service !== service || seen.has(image.src)) continue;
    seen.add(image.src);
    const caption = image.location.trim();
    picked.push({
      src: image.src,
      alt: image.alt.trim() || caption || "Portfolio still",
      ...(caption ? { caption } : {}),
    });
  }
  return picked;
}

type LooseSection = {
  id: string;
  data?: unknown;
  images?: { src?: string }[];
};

/** Every image src in the deck, optionally ignoring one section (the one being filled). */
export function collectDeckImageSrcs(sections: LooseSection[], exceptSectionId?: string) {
  const srcs = new Set<string>();
  const walk = (value: unknown) => {
    if (!value || typeof value !== "object") return;
    if (Array.isArray(value)) {
      value.forEach(walk);
      return;
    }
    const record = value as Record<string, unknown>;
    if (typeof record.src === "string" && record.src.trim()) srcs.add(record.src.trim());
    for (const child of Object.values(record)) {
      if (child && typeof child === "object") walk(child);
    }
  };
  for (const section of sections) {
    if (exceptSectionId && section.id === exceptSectionId) continue;
    walk(section.data);
    walk(section.images);
  }
  return srcs;
}
