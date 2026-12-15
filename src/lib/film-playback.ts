const INSTAGRAM_CODE = /^[A-Za-z0-9_-]{5,20}$/;

export type FilmPlayback =
  | { kind: "file" }
  | { kind: "embed"; src: string }
  | { kind: "link"; href: string; instagram: boolean };

type PlaybackVideo = {
  platform: string;
  url: string;
  youtubeId?: string;
  embedUrl?: string;
};

/**
 * Canonical Instagram post for a reel, post, or TV link.
 * `/embed/` and extra path segments are dropped. `reels` becomes `reel`.
 */
export function instagramPostUrl(raw: string | null | undefined): string | null {
  if (!raw) return null;
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    return null;
  }
  if (url.protocol !== "https:") return null;
  const host = url.hostname.replace(/^www\./, "").replace(/^m\./, "").toLowerCase();
  if (host !== "instagram.com") return null;
  const [, kind, code] = url.pathname.split("/");
  const normalizedKind = kind === "reels" ? "reel" : kind;
  if ((normalizedKind !== "reel" && normalizedKind !== "p" && normalizedKind !== "tv") || !INSTAGRAM_CODE.test(code ?? "")) {
    return null;
  }
  return `https://www.instagram.com/${normalizedKind}/${code}/`;
}

/** Post URL for an Instagram film. YouTube and uploaded films are left alone. */
export function instagramWatchHref(video: {
  platform?: string;
  url?: string;
  embedUrl?: string;
}): string | null {
  if (video.platform === "youtube" || video.platform === "file") return null;
  const fromUrl = instagramPostUrl(video.url);
  if (fromUrl) return fromUrl;
  const fromEmbed = instagramPostUrl(video.embedUrl);
  if (fromEmbed) return fromEmbed;
  const url = video.url?.trim() ?? "";
  if (video.platform === "instagram" && /^https:\/\//i.test(url)) return url;
  return null;
}

/** How a public film card opens. Instagram always leaves the site. */
export function filmPlayback(video: PlaybackVideo): FilmPlayback {
  if (video.platform === "file") return { kind: "file" };

  if (video.platform === "instagram") {
    return { kind: "link", href: instagramWatchHref(video) || video.url, instagram: true };
  }

  const instagram = instagramWatchHref(video);
  if (instagram) return { kind: "link", href: instagram, instagram: true };

  if (video.platform === "youtube") {
    if (video.youtubeId) {
      return {
        kind: "embed",
        src: `https://www.youtube-nocookie.com/embed/${video.youtubeId}?autoplay=1`,
      };
    }
    return { kind: "link", href: video.url, instagram: false };
  }

  if (video.embedUrl) return { kind: "embed", src: video.embedUrl };
  return { kind: "link", href: video.url, instagram: false };
}
