import { useMemo, useState } from 'react';
import { ArrowUpRight, ExternalLink, Star } from 'lucide-react';
import { YOUTUBE_CHANNEL_URL, YOUTUBE_HANDLE } from '../data/seed';
import type { VideoCategory, VideoItem } from '../types';
import { VideoFrame } from './VideoFrame';

interface ShowreelSectionProps {
  videos: VideoItem[];
  onOpenAdmin: () => void;
}

export function ShowreelSection({ videos, onOpenAdmin }: ShowreelSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<'All' | VideoCategory>('All');

  const categories = useMemo(() => {
    const present = Array.from(new Set(videos.map((v) => v.category)));
    return ['All', ...present] as Array<'All' | VideoCategory>;
  }, [videos]);

  const filteredVideos = useMemo(() => {
    if (selectedCategory === 'All') return videos;
    return videos.filter((v) => v.category === selectedCategory);
  }, [videos, selectedCategory]);

  return (
    <section
      id="showreel"
      className="border-b border-[#1F2632] bg-[#0D1015] py-24 lg:py-32"
    >
      <div className="mx-auto max-w-[1280px] px-6 sm:px-8 lg:px-12">
        {/* Section header */}
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div className="space-y-4">
            <p className="text-xs uppercase tracking-[0.18em] text-[#7F8B9C]">
              01 · Motion Archive
            </p>
            <h2 className="font-display text-3xl font-bold tracking-tight text-[#F3F5F8] sm:text-4xl lg:text-[2.75rem]">
              Featured Showreel &amp; Animation Clips
            </h2>
            <p className="max-w-[58ch] text-sm leading-relaxed text-[#A1ABBB]">
              Selected character motion, combat sequences, and movement systems from{' '}
              <a
                href={YOUTUBE_CHANNEL_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#F3F5F8] underline decoration-[#2C3545] underline-offset-4 transition-colors hover:border-[#3B82F6] hover:text-[#60A5FA]"
              >
                {YOUTUBE_HANDLE}
              </a>
              . Also supports Streamable, Google Drive, Veed, and X embeds.
            </p>
          </div>

          <a
            href={YOUTUBE_CHANNEL_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-sm border border-[#2C3545] bg-[#12161D] px-4 py-2.5 text-xs uppercase tracking-wider text-[#F3F5F8] transition-colors hover:border-[#3B82F6] hover:text-[#60A5FA]"
          >
            YouTube Channel
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>

        {/* Filter pills */}
        {categories.length > 2 && (
          <div
            className="mt-10 flex flex-wrap gap-2"
            role="tablist"
            aria-label="Filter animation clips"
          >
            {categories.map((cat) => {
              const isActive = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-sm border px-3.5 py-2 text-[11px] uppercase tracking-wider transition-colors ${
                    isActive
                      ? 'border-[#3B82F6] bg-[#171C25] text-[#60A5FA]'
                      : 'border-[#1F2632] bg-[#12161D] text-[#A1ABBB] hover:border-[#2C3545] hover:text-[#F3F5F8]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        )}

        {/* Spaced video grid */}
        <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          {filteredVideos.map((video) => (
            <article
              key={video.id}
              className="flex h-full flex-col rounded-sm border border-[#1F2632] bg-[#12161D] p-4 transition-colors hover:border-[#2C3545]"
            >
              <VideoFrame
                video={video}
                onConfigureClick={video.isStarterPlaceholder ? onOpenAdmin : undefined}
              />

              <div className="flex flex-1 flex-col justify-between px-1 pt-5 pb-1">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-sm border border-[#1F2632] bg-[#171C25] px-2.5 py-1 text-[10px] uppercase tracking-wider text-[#A1ABBB]">
                      {video.category}
                    </span>
                    <span className="rounded-sm border border-[#1F2632] bg-[#0D1015] px-2.5 py-1 text-[10px] uppercase tracking-wider text-[#7F8B9C]">
                      {video.platform}
                    </span>
                    {video.featured && (
                      <span className="inline-flex items-center gap-1 rounded-sm border border-[#3B82F6]/50 bg-[#171C25] px-2.5 py-1 text-[10px] uppercase tracking-wider text-[#60A5FA]">
                        <Star className="h-3 w-3" />
                        Featured
                      </span>
                    )}
                  </div>

                  <h3 className="font-display text-xl font-bold text-[#F3F5F8]">
                    {video.title}
                  </h3>

                  <p className="text-xs leading-[1.75] text-[#A1ABBB]">
                    {video.description}
                  </p>
                </div>

                {!video.isStarterPlaceholder && video.url && (
                  <div className="mt-5 border-t border-[#1F2632] pt-4">
                    <a
                      href={video.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-[#A1ABBB] transition-colors hover:text-[#60A5FA]"
                    >
                      Watch on {video.platform}
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>

        {filteredVideos.length === 0 && (
          <div className="mt-12 rounded-sm border border-[#1F2632] bg-[#12161D] p-12 text-center text-xs text-[#7F8B9C]">
            No clips match the selected category. Add or update clips inside the Admin Area.
          </div>
        )}
      </div>
    </section>
  );
}
