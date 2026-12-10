export type VideoPlayerMode = "iframe" | "video";

export interface ResolvedVideoSource {
  provider: string;
  mode: VideoPlayerMode;
  embedUrl: string;
  directUrl: string;
}

const DIRECT_VIDEO_EXTENSION_RE = /\.(mp4|webm|ogg|ogv|mov|m4v|m3u8)(\?|#|$)/i;

/**
 * Validates that a string is an http/https URL.
 */
export function normalizeVideoUrl(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

function extractGoogleDriveFileId(url: URL): string | null {
  if (!url.hostname.includes("drive.google.com")) return null;

  // Format: /file/d/<ID>/view or /file/d/<ID>/preview
  const fileMatch = url.pathname.match(/\/file\/d\/([^/]+)/);
  if (fileMatch?.[1]) return fileMatch[1];

  // Format: /open?id=<ID> or /uc?id=<ID>
  const idParam = url.searchParams.get("id");
  if (idParam) return idParam;

  return null;
}

function extractYouTubeId(url: URL): string | null {
  const host = url.hostname.replace(/^www\./, "");
  if (host === "youtu.be") {
    return url.pathname.split("/").filter(Boolean)[0] ?? null;
  }
  if (host === "youtube.com" || host === "m.youtube.com") {
    if (url.pathname === "/watch") {
      return url.searchParams.get("v");
    }
    const pathMatch = url.pathname.match(/^\/(embed|shorts|live)\/([^/?#]+)/);
    if (pathMatch?.[2]) return pathMatch[2];
  }
  return null;
}

function extractVimeoId(url: URL): string | null {
  const host = url.hostname.replace(/^www\./, "");
  if (host === "vimeo.com") {
    const match = url.pathname.match(/^\/(\d+)/);
    return match?.[1] ?? null;
  }
  if (host === "player.vimeo.com") {
    const match = url.pathname.match(/^\/video\/(\d+)/);
    return match?.[1] ?? null;
  }
  return null;
}

function extractLoomId(url: URL): string | null {
  const host = url.hostname.replace(/^www\./, "");
  if (host === "loom.com") {
    const match = url.pathname.match(/^\/(share|embed)\/([a-zA-Z0-9]+)/);
    return match?.[2] ?? null;
  }
  return null;
}

function buildDropboxRawUrl(url: URL): string {
  const next = new URL(url.toString());
  next.searchParams.delete("dl");
  next.searchParams.set("raw", "1");
  return next.toString();
}

/**
 * Resolves a pasted video URL (Google Drive, Dropbox, YouTube, Vimeo, Loom,
 * direct MP4/WebM, or generic link) into a playable embed or HTML5 video source.
 */
export function resolveVideoSource(rawUrl: string): ResolvedVideoSource {
  const safeUrl = normalizeVideoUrl(rawUrl) ?? "";
  if (!safeUrl) {
    return {
      provider: "Link",
      mode: "iframe",
      embedUrl: "",
      directUrl: "",
    };
  }

  const parsed = new URL(safeUrl);
  const host = parsed.hostname.replace(/^www\./, "");

  const driveId = extractGoogleDriveFileId(parsed);
  if (driveId) {
    const previewUrl = `https://drive.google.com/file/d/${encodeURIComponent(driveId)}/preview`;
    return {
      provider: "Google Drive",
      mode: "iframe",
      embedUrl: previewUrl,
      directUrl: `https://drive.google.com/uc?export=download&id=${encodeURIComponent(driveId)}`,
    };
  }

  if (host.endsWith("dropbox.com") || host === "dl.dropboxusercontent.com") {
    const rawDropbox = buildDropboxRawUrl(parsed);
    return {
      provider: "Dropbox",
      mode: "video",
      embedUrl: rawDropbox,
      directUrl: rawDropbox,
    };
  }

  const ytId = extractYouTubeId(parsed);
  if (ytId) {
    return {
      provider: "YouTube",
      mode: "iframe",
      embedUrl: `https://www.youtube.com/embed/${encodeURIComponent(ytId)}?rel=0`,
      directUrl: safeUrl,
    };
  }

  const vimeoId = extractVimeoId(parsed);
  if (vimeoId) {
    return {
      provider: "Vimeo",
      mode: "iframe",
      embedUrl: `https://player.vimeo.com/video/${encodeURIComponent(vimeoId)}`,
      directUrl: safeUrl,
    };
  }

  const loomId = extractLoomId(parsed);
  if (loomId) {
    return {
      provider: "Loom",
      mode: "iframe",
      embedUrl: `https://www.loom.com/embed/${encodeURIComponent(loomId)}`,
      directUrl: safeUrl,
    };
  }

  if (DIRECT_VIDEO_EXTENSION_RE.test(parsed.pathname + parsed.search)) {
    return {
      provider: "Direct Video",
      mode: "video",
      embedUrl: safeUrl,
      directUrl: safeUrl,
    };
  }

  return {
    provider: host || "Web Video",
    mode: "video",
    embedUrl: safeUrl,
    directUrl: safeUrl,
  };
}

export function deriveVideoTitle(rawUrl: string): string {
  const source = resolveVideoSource(rawUrl);
  try {
    const parsed = new URL(rawUrl);
    const segments = parsed.pathname.split("/").filter(Boolean);
    const last = segments[segments.length - 1];
    if (last && DIRECT_VIDEO_EXTENSION_RE.test(last)) {
      return decodeURIComponent(last).slice(0, 80);
    }
  } catch {
    // Ignore parse failure
  }
  return `${source.provider} Video`;
}
