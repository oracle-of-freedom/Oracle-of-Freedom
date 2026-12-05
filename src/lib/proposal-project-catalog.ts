import { hasPhotoCredit, isPhotoServiceId, photoServiceLabel, type PhotoCredit } from "@/lib/photo-credit";
import {
  DECK_PORTFOLIO_URL,
  DEFAULT_PROJECT_TILES,
  sameMediaUrl,
  type ProjectMatch,
} from "@/lib/proposal-projects";

export type CatalogPhoto = {
  id: string;
  src: string;
  alt: string;
  credit?: PhotoCredit | null;
  placeholder?: boolean;
};

export type CatalogFilm = {
  id: string;
  url: string;
  posterSrc: string;
  caption: string;
  credit?: PhotoCredit | null;
};

export type ProjectCatalogItem = {
  id: string;
  kind: "photos" | "film";
  client: string;
  location: string;
  service: string;
  serviceLabel: string;
  title: string;
  descriptor: string;
  imageSrc: string;
  imageAlt: string;
  href: string;
  sourceUrl: string;
  caption: string;
  order: number;
};

export type ProjectTileRef = {
  id: string;
  sourceId?: string;
  titleOverride?: string;
  kind?: "photos" | "film";
  title?: string;
  descriptor?: string;
  href?: string;
  imageSrc?: string;
  match?: ProjectMatch;
};

const APPROVED_FILM_URLS = DEFAULT_PROJECT_TILES.filter((tile) => tile.kind === "film").map((tile) => tile.href);

function creditOf(credit?: PhotoCredit | null) {
  return {
    client: credit?.client?.trim() || "",
    location: credit?.location?.trim() || "",
    service: credit?.service?.trim() || "",
  };
}

function defaultTitle(client: string, service: string, caption: string) {
  if (client && isPhotoServiceId(service)) return `${client} ${photoServiceLabel(service, "en")}`;
  return caption || client;
}

export function buildProjectCatalog(photos: CatalogPhoto[], films: CatalogFilm[]): ProjectCatalogItem[] {
  const items: ProjectCatalogItem[] = [];
  photos.forEach((photo, index) => {
    if (!photo.id || !photo.src || photo.placeholder) return;
    if (!hasPhotoCredit(photo.credit)) return;
    const credit = creditOf(photo.credit);
    const title = defaultTitle(credit.client, credit.service, photo.alt.trim());
    items.push({
      id: photo.id,
      kind: "photos",
      client: credit.client,
      location: credit.location,
      service: credit.service,
      serviceLabel: isPhotoServiceId(credit.service) ? photoServiceLabel(credit.service, "en") : "",
      title,
      descriptor: credit.location,
      imageSrc: photo.src,
      imageAlt: photo.alt.trim() || title,
      href: DECK_PORTFOLIO_URL,
      sourceUrl: "",
      caption: photo.alt.trim(),
      order: index,
    });
  });
  const photoCount = items.length;
  films.forEach((film, index) => {
    if (!film.id) return;
    const labelled = hasPhotoCredit(film.credit);
    const approved = Boolean(film.url && APPROVED_FILM_URLS.some((url) => sameMediaUrl(url, film.url)));
    if (!labelled && !approved) return;
    const credit = creditOf(film.credit);
    const caption = film.caption.trim();
    const title = defaultTitle(credit.client, credit.service, caption);
    items.push({
      id: `film:${film.id}`,
      kind: "film",
      client: credit.client,
      location: credit.location,
      service: credit.service,
      serviceLabel: isPhotoServiceId(credit.service) ? photoServiceLabel(credit.service, "en") : "",
      title: title || caption || "Film",
      descriptor: credit.location,
      imageSrc: film.posterSrc,
      imageAlt: caption || title,
      href: film.url,
      sourceUrl: film.url,
      caption,
      order: photoCount + index,
    });
  });
  return items;
}

export function catalogGroupName(item: ProjectCatalogItem) {
  return item.client || item.location || "Other";
}

export function groupCatalog(items: ProjectCatalogItem[]) {
  const groups = new Map<string, ProjectCatalogItem[]>();
  for (const item of items) {
    const name = catalogGroupName(item);
    const list = groups.get(name) || [];
    list.push(item);
    groups.set(name, list);
  }
  return [...groups.entries()]
    .map(([name, group]) => ({
      name,
      items: [...group].sort((a, b) => a.order - b.order),
    }))
    .sort((a, b) => {
      if (a.name === "Other") return 1;
      if (b.name === "Other") return -1;
      return a.name.localeCompare(b.name);
    });
}

export function searchCatalog(items: ProjectCatalogItem[], query: string) {
  const needle = query.trim().toLowerCase();
  if (!needle) return items;
  return items.filter((item) => {
    const haystack = [item.client, item.location, item.serviceLabel, item.service, item.title, item.caption]
      .join(" ")
      .toLowerCase();
    return haystack.includes(needle);
  });
}

export function matchDefaultTiles(items: ProjectCatalogItem[]) {
  return DEFAULT_PROJECT_TILES.map((seed, index) => {
    const hit =
      seed.kind === "film"
        ? items.find((item) => item.kind === "film" && item.sourceUrl && sameMediaUrl(item.sourceUrl, seed.href))
        : items.find(
            (item) =>
              item.kind === "photos" &&
              item.service === seed.match.service &&
              item.client.toLowerCase().includes((seed.match.client || "").toLowerCase()),
          );
    return {
      id: `seed_${index + 1}`,
      ...(hit ? { sourceId: hit.id } : {}),
      kind: seed.kind,
      title: hit?.title || seed.title,
      match: seed.match,
      href: hit?.href || seed.href,
    } satisfies ProjectTileRef;
  });
}

export type ResolvedProjectTile = {
  id: string;
  sourceId: string;
  kind: "photos" | "film";
  title: string;
  descriptor: string;
  imageSrc: string;
  imageAlt: string;
  href: string;
  matched: boolean;
};

export function resolveStoredTile(tile: ProjectTileRef, items: ProjectCatalogItem[]): ResolvedProjectTile {
  const fromSource = tile.sourceId ? items.find((item) => item.id === tile.sourceId) : undefined;
  const matchUrl = tile.match?.url || "";
  const matchClient = tile.match?.client || "";
  const matchService = tile.match?.service || "";
  const fromMatch =
    fromSource ||
    (matchUrl
      ? items.find((item) => item.kind === "film" && item.sourceUrl && sameMediaUrl(item.sourceUrl, matchUrl))
      : matchClient
        ? items.find(
            (item) =>
              item.kind === (tile.kind || "photos") &&
              (!matchService || item.service === matchService) &&
              item.client.toLowerCase().includes(matchClient.toLowerCase()),
          )
        : undefined);
  const item = fromSource || fromMatch;
  if (!item || (tile.sourceId && !fromSource)) {
    return {
      id: tile.id,
      sourceId: tile.sourceId || "",
      kind: tile.kind || "photos",
      title: tile.titleOverride?.trim() || tile.title || "Recent project",
      descriptor: tile.descriptor || "",
      imageSrc: "",
      imageAlt: "",
      href: tile.href || "",
      matched: false,
    };
  }
  const storedTitle = tile.title?.trim() || "";
  const title =
    tile.titleOverride?.trim() || (!item.client && storedTitle ? storedTitle : item.title);
  return {
    id: tile.id,
    sourceId: item.id,
    kind: item.kind,
    title,
    descriptor: item.descriptor,
    imageSrc: item.imageSrc,
    imageAlt: item.imageAlt,
    href: item.href,
    matched: true,
  };
}

export function isFactoryProjectTiles(
  tiles: { kind?: string; sourceId?: string; titleOverride?: string; match?: ProjectMatch }[],
) {
  if (tiles.length !== DEFAULT_PROJECT_TILES.length) return false;
  return tiles.every((tile, index) => {
    if (tile.sourceId || tile.titleOverride) return false;
    const seed = DEFAULT_PROJECT_TILES[index]!;
    if (tile.kind !== seed.kind) return false;
    const match = tile.match || {};
    if (seed.kind === "film") return sameMediaUrl(match.url || "", seed.href);
    return (
      (match.client || "").toLowerCase() === (seed.match.client || "").toLowerCase() &&
      match.service === seed.match.service
    );
  });
}

export type SharedClient = {
  id: string;
  name: string;
  url?: string;
  logoSrc?: string;
  enabled: boolean;
};

export type WorkedWithDeckInput = {
  heading: string;
  hiddenIds?: string[];
  items?: { name: string; enabled: boolean }[];
};

/** Turn a stored name list into hide-flags against the shared Studio list. */
export function upgradeWorkedWithDeck(data: WorkedWithDeckInput, clients: SharedClient[]) {
  const heading = data.heading || "Worked with";
  const items = data.items || [];
  if (!items.length) {
    return {
      heading,
      hiddenIds: [...(data.hiddenIds || [])],
      unmatchedNames: [] as string[],
    };
  }
  const byName = new Map(items.map((item) => [item.name.trim().toLowerCase(), item.enabled]));
  const hidden = new Set(data.hiddenIds || []);
  const unmatchedNames: string[] = [];
  for (const item of items) {
    const key = item.name.trim().toLowerCase();
    if (!key) continue;
    const hit = clients.find((client) => client.name.trim().toLowerCase() === key);
    if (!hit) unmatchedNames.push(item.name.trim());
  }
  for (const client of clients) {
    const explicit = byName.get(client.name.trim().toLowerCase());
    if (explicit === false) hidden.add(client.id);
    else if (explicit === undefined && !client.enabled) hidden.add(client.id);
  }
  return { heading, hiddenIds: [...hidden], unmatchedNames };
}

export function deckWorkedWithClients(clients: SharedClient[], hiddenIds: string[]) {
  const hidden = new Set(hiddenIds);
  return clients.filter((client) => !hidden.has(client.id));
}

export function hiddenIdsForNewDeck(clients: SharedClient[]) {
  return clients.filter((client) => !client.enabled).map((client) => client.id);
}
