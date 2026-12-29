import type { ParsedVideoEmbed, VideoItem, VideoPlatform } from '../types';

/**
 * Extracts a YouTube video ID from standard watch, youtu.be, shorts, live, or embed URLs.
 */
export function extractYouTubeId(url: string): string | null {
  const trimmed = url.trim();
  const patterns = [
    /(?:youtube\.com\/watch\?.*v=)([a-zA-Z0-9_-]{11})/,
    /(?:youtu\.be\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/live\/)([a-zA-Z0-9_-]{11})/,
  ];

  for (const pattern of patterns) {
    const match = trimmed.match(pattern);
    if (match?.[1]) return match[1];
  }
  return null;
}

/**
 * Extracts a Streamable short code from streamable.com/<ID> or streamable.com/e/<ID>.
 */
export function extractStreamableId(url: string): string | null {
  const match = url.trim().match(/streamable\.com\/(?:e\/|o\/)?([a-zA-Z0-9]+)/i);
  return match?.[1] ?? null;
}

/**
 * Extracts a Google Drive file ID from /file/d/<ID>/view, /preview, or open?id=<ID>.
 */
export function extractGoogleDriveId(url: string): string | null {
  const trimmed = url.trim();
  const pathMatch = trimmed.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/i);
  if (pathMatch?.[1]) return pathMatch[1];

  const queryMatch = trimmed.match(/drive\.google\.com\/(?:open|uc)\?.*id=([a-zA-Z0-9_-]+)/i);
  if (queryMatch?.[1]) return queryMatch[1];

  return null;
}

/**
 * Extracts a Veed video ID from veed.io/view/<ID> or veed.io/embed/<ID>.
 */
export function extractVeedId(url: string): string | null {
  const match = url.trim().match(/veed\.io\/(?:view|embed)\/([a-zA-Z0-9-]+)/i);
  return match?.[1] ?? null;
}

/**
 * Extracts an X / Twitter status ID from x.com/.../status/<ID> or twitter.com/.../status/<ID>.
 */
export function extractXStatusId(url: string): string | null {
  const match = url.trim().match(/(?:x\.com|twitter\.com)\/[^/]+\/status\/(\d+)/i);
  return match?.[1] ?? null;
}

export function detectPlatformFromUrl(url: string): VideoPlatform | null {
  const lower = url.trim().toLowerCase();
  if (!lower) return null;
  if (lower.includes('youtube.com') || lower.includes('youtu.be')) return 'YouTube';
  if (lower.includes('streamable.com')) return 'Streamable';
  if (lower.includes('drive.google.com')) return 'Google Drive';
  if (lower.includes('veed.io')) return 'Veed';
  if (lower.includes('x.com') || lower.includes('twitter.com')) return 'X';
  return null;
}

function isSafeHttpUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

/**
 * Converts a user-supplied video URL into an embeddable player descriptor.
 * Automatically handles YouTube, Streamable, Google Drive, Veed, and X links.
 */
export function parseVideoEmbed(
  rawUrl: string,
  platformHint?: VideoPlatform,
  isStarterPlaceholder?: boolean
): ParsedVideoEmbed {
  const trimmed = rawUrl.trim();

  if (trimmed.startsWith('idb://') && !isStarterPlaceholder) {
    const key = trimmed.slice('idb://'.length).trim();
    return {
      kind: 'local',
      embedUrl: null,
      externalUrl: null,
      detectedPlatform: 'Upload',
      videoId: key || null,
      thumbnailUrl: null,
      localBlobKey: key || null,
    };
  }

  if (!trimmed || isStarterPlaceholder || !isSafeHttpUrl(trimmed)) {
    return {
      kind: 'placeholder',
      embedUrl: null,
      externalUrl: isSafeHttpUrl(trimmed) ? trimmed : null,
      detectedPlatform: platformHint ?? detectPlatformFromUrl(trimmed),
      videoId: null,
      thumbnailUrl: null,
    };
  }

  const detected = detectPlatformFromUrl(trimmed) ?? platformHint ?? null;

  if (detected === 'YouTube') {
    const id = extractYouTubeId(trimmed);
    if (id) {
      return {
        kind: 'iframe',
        embedUrl: `https://www.youtube.com/embed/${id}?rel=0&modestbranding=1`,
        externalUrl: trimmed,
        detectedPlatform: 'YouTube',
        videoId: id,
        thumbnailUrl: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
      };
    }
  }

  if (detected === 'Streamable') {
    const id = extractStreamableId(trimmed);
    if (id) {
      return {
        kind: 'iframe',
        embedUrl: `https://streamable.com/e/${id}`,
        externalUrl: trimmed,
        detectedPlatform: 'Streamable',
        videoId: id,
        thumbnailUrl: null,
      };
    }
  }

  if (detected === 'Google Drive') {
    const id = extractGoogleDriveId(trimmed);
    if (id) {
      return {
        kind: 'iframe',
        embedUrl: `https://drive.google.com/file/d/${id}/preview`,
        externalUrl: trimmed,
        detectedPlatform: 'Google Drive',
        videoId: id,
        thumbnailUrl: null,
      };
    }
  }

  if (detected === 'Veed') {
    const id = extractVeedId(trimmed);
    if (id) {
      return {
        kind: 'iframe',
        embedUrl: `https://www.veed.io/embed/${id}`,
        externalUrl: trimmed,
        detectedPlatform: 'Veed',
        videoId: id,
        thumbnailUrl: null,
      };
    }
  }

  if (detected === 'X') {
    const id = extractXStatusId(trimmed);
    return {
      kind: 'external',
      embedUrl: null,
      externalUrl: trimmed,
      detectedPlatform: 'X',
      videoId: id,
      thumbnailUrl: null,
    };
  }

  return {
    kind: 'external',
    embedUrl: null,
    externalUrl: trimmed,
    detectedPlatform: detected,
    videoId: null,
    thumbnailUrl: null,
  };
}

export function getFeaturedVideo(videos: VideoItem[]): VideoItem | null {
  if (videos.length === 0) return null;
  return videos.find((v) => v.featured) ?? videos[0];
}
