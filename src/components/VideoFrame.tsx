import { useEffect, useState } from 'react';
import { ExternalLink, Film, Loader2, Play } from 'lucide-react';
import type { VideoItem } from '../types';
import { getVideoBlob } from '../utils/videoDb';
import { parseVideoEmbed } from '../utils/videoParser';

interface VideoFrameProps {
  video: VideoItem;
  priority?: boolean;
  previewObjectUrl?: string | null;
  onConfigureClick?: () => void;
}

/**
 * Clean 16:9 widescreen cinema frame that automatically embeds YouTube, Streamable,
 * Google Drive, and Veed URLs, plays PC-uploaded videos stored in IndexedDB,
 * renders a sleek external card for X links, and displays an editorial cinema-grading
 * poster for unlinked starter items.
 */
export function VideoFrame({
  video,
  priority = false,
  previewObjectUrl = null,
  onConfigureClick,
}: VideoFrameProps) {
  const parsed = parseVideoEmbed(video.url, video.platform, video.isStarterPlaceholder);
  const [localUrl, setLocalUrl] = useState<string | null>(null);
  const [localLoading, setLocalLoading] = useState(false);
  const [localMissing, setLocalMissing] = useState(false);

  useEffect(() => {
    if (previewObjectUrl) {
      setLocalUrl(null);
      setLocalLoading(false);
      setLocalMissing(false);
      return;
    }

    if (parsed.kind !== 'local' || !parsed.localBlobKey) {
      setLocalUrl(null);
      setLocalLoading(false);
      setLocalMissing(false);
      return;
    }

    let active = true;
    let createdUrl: string | null = null;

    setLocalLoading(true);
    setLocalMissing(false);

    getVideoBlob(parsed.localBlobKey)
      .then((blob) => {
        if (!active) return;
        if (blob) {
          createdUrl = URL.createObjectURL(blob);
          setLocalUrl(createdUrl);
          setLocalMissing(false);
        } else {
          setLocalUrl(null);
          setLocalMissing(true);
        }
      })
      .catch(() => {
        if (!active) return;
        setLocalUrl(null);
        setLocalMissing(true);
      })
      .finally(() => {
        if (active) setLocalLoading(false);
      });

    return () => {
      active = false;
      if (createdUrl) {
        URL.revokeObjectURL(createdUrl);
      }
    };
  }, [parsed.kind, parsed.localBlobKey, previewObjectUrl]);

  // Direct preview URL (unsaved selected file in Admin) or loaded IndexedDB blob
  const activeLocalSrc = previewObjectUrl || localUrl;

  if (previewObjectUrl || parsed.kind === 'local') {
    if (activeLocalSrc) {
      return (
        <div className="relative aspect-video w-full overflow-hidden rounded-sm border border-[#1F2632] bg-[#090B0E]">
          <video
            src={activeLocalSrc}
            controls
            playsInline
            preload="metadata"
            aria-label={video.title}
            className="h-full w-full bg-[#090B0E] object-contain"
          />
        </div>
      );
    }

    if (localLoading) {
      return (
        <div className="flex aspect-video w-full flex-col items-center justify-center gap-3 rounded-sm border border-[#1F2632] bg-[#0D1015] text-xs text-[#7F8B9C]">
          <Loader2 className="h-5 w-5 animate-spin" />
          <span>Loading uploaded video...</span>
        </div>
      );
    }

    if (localMissing) {
      return (
        <div className="flex aspect-video w-full flex-col items-center justify-center gap-2 rounded-sm border border-[#1F2632] bg-[#0D1015] p-6 text-center cinema-grid">
          <Film className="h-5 w-5 text-[#7F8B9C]" />
          <p className="font-display text-sm font-semibold text-[#F3F5F8]">
            {video.title}
          </p>
          <p className="max-w-xs text-[11px] leading-relaxed text-[#7F8B9C]">
            This video was uploaded locally in another browser. Re-upload it in Admin
            or use a hosted link (YouTube, Streamable, Google Drive) so every visitor
            can watch it.
          </p>
        </div>
      );
    }
  }

  if (parsed.kind === 'iframe' && parsed.embedUrl) {
    return (
      <div className="relative aspect-video w-full overflow-hidden rounded-sm border border-[#1F2632] bg-[#090B0E]">
        <iframe
          src={parsed.embedUrl}
          title={video.title}
          loading={priority ? 'eager' : 'lazy'}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
          allowFullScreen
          className="h-full w-full border-0"
        />
      </div>
    );
  }

  if (parsed.kind === 'external' && parsed.externalUrl) {
    return (
      <a
        href={parsed.externalUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="group relative flex aspect-video w-full flex-col justify-between overflow-hidden rounded-sm border border-[#1F2632] bg-[#0D1015] p-6 transition-colors hover:border-[#3B82F6] cinema-grid"
      >
        <div className="flex items-center justify-between text-[11px] uppercase tracking-wider text-[#7F8B9C]">
          <span>{parsed.detectedPlatform ?? video.platform}</span>
          <span className="inline-flex items-center gap-1.5 text-[#A1ABBB] transition-colors group-hover:text-[#60A5FA]">
            Open Clip
            <ExternalLink className="h-3.5 w-3.5" />
          </span>
        </div>

        <div className="flex flex-col items-center justify-center gap-4 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[#2C3545] bg-[#12161D] text-[#F3F5F8] transition-colors group-hover:border-[#3B82F6] group-hover:text-[#60A5FA]">
            <Play className="ml-0.5 h-5 w-5" />
          </div>
          <div className="space-y-1">
            <p className="font-display text-lg font-semibold text-[#F3F5F8]">
              {video.title}
            </p>
            <p className="text-xs text-[#7F8B9C]">
              Watch directly on {parsed.detectedPlatform ?? video.platform}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between text-[10px] uppercase tracking-widest text-[#7F8B9C]">
          <span>{video.category}</span>
          <span>16:9 PREVIEW</span>
        </div>
      </a>
    );
  }

  // Starter cinema-grading poster state (shown until live link or upload is added in /admin)
  return (
    <div className="group relative flex aspect-video w-full flex-col justify-between overflow-hidden rounded-sm border border-[#1F2632] bg-[#0D1015] p-5 sm:p-6 cinema-grid">
      {/* Top cinema frame telemetry */}
      <div className="flex items-center justify-between gap-2 text-[10px] uppercase tracking-[0.14em] text-[#7F8B9C]">
        <span className="inline-flex items-center gap-2">
          <Film className="h-3.5 w-3.5 text-[#7F8B9C]" />
          {video.platform}
        </span>
        <span className="rounded-sm border border-[#1F2632] bg-[#12161D] px-2 py-0.5 text-[#A1ABBB]">
          {video.category}
        </span>
      </div>

      {/* Center focal frame */}
      <div className="my-auto flex flex-col items-center justify-center gap-3 text-center">
        <div
          className={`flex items-center justify-center rounded-full border border-[#2C3545] bg-[#12161D] text-[#F3F5F8] transition-colors ${
            priority ? 'h-16 w-16' : 'h-12 w-12'
          }`}
          aria-hidden="true"
        >
          <Play className={priority ? 'ml-0.5 h-6 w-6' : 'ml-0.5 h-4 w-4'} />
        </div>

        <div className="space-y-1">
          <p className={`font-display font-semibold text-[#F3F5F8] ${priority ? 'text-xl sm:text-2xl' : 'text-base sm:text-lg'}`}>
            {video.title}
          </p>
          <p className="text-[11px] text-[#7F8B9C]">
            {video.metaLabel ?? `Ready for ${video.platform} link`}
          </p>
        </div>

        {onConfigureClick && (
          <button
            type="button"
            onClick={onConfigureClick}
            className="mt-1 rounded-sm border border-[#2C3545] bg-[#12161D] px-3 py-1 text-[10px] uppercase tracking-wider text-[#A1ABBB] transition-colors hover:border-[#3B82F6] hover:text-[#60A5FA]"
          >
            Add link or upload in Admin
          </button>
        )}
      </div>

      {/* Subtle cinema timeline scrubber bar */}
      <div className="space-y-2">
        <div className="relative h-[2px] w-full bg-[#1F2632]">
          <div
            className={`absolute left-0 top-0 h-full bg-[#A1ABBB]/50 ${
              priority ? 'w-1/3' : 'w-1/4'
            }`}
          />
          <div
            className={`absolute -top-1 h-2.5 w-[2px] bg-[#F3F5F8] ${
              priority ? 'left-1/3' : 'left-1/4'
            }`}
          />
        </div>
        <div className="flex items-center justify-between text-[10px] tracking-widest text-[#7F8B9C]">
          <span>00:00:00:00</span>
          <span className="uppercase">Starter Slot</span>
        </div>
      </div>

      {/* Minimal camera crop corners */}
      <span className="pointer-events-none absolute left-2.5 top-2.5 h-2.5 w-2.5 border-l border-t border-[#2C3545]" aria-hidden="true" />
      <span className="pointer-events-none absolute right-2.5 top-2.5 h-2.5 w-2.5 border-r border-t border-[#2C3545]" aria-hidden="true" />
      <span className="pointer-events-none absolute bottom-2.5 left-2.5 h-2.5 w-2.5 border-b border-l border-[#2C3545]" aria-hidden="true" />
      <span className="pointer-events-none absolute bottom-2.5 right-2.5 h-2.5 w-2.5 border-b border-r border-[#2C3545]" aria-hidden="true" />
    </div>
  );
}
