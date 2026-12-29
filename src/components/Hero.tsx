import { ArrowDownRight, Play } from 'lucide-react';
import type { AvailabilityStatus, VideoItem } from '../types';
import { VideoFrame } from './VideoFrame';

interface HeroProps {
  featuredVideo: VideoItem | null;
  availability: AvailabilityStatus;
  onOpenAdmin: () => void;
}

export function Hero({ featuredVideo, availability, onOpenAdmin }: HeroProps) {
  return (
    <section
      id="top"
      className="relative border-b border-[#1F2632] bg-[#090B0E] py-20 sm:py-24 lg:py-32"
    >
      <div className="mx-auto max-w-[1280px] px-6 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left column: Value prop, subheadline, CTAs, trust signal */}
          <div className="lg:col-span-6 space-y-8">
            <h1 className="font-display text-[clamp(2.5rem,5vw,4rem)] font-bold leading-[1.04] tracking-[-0.035em] text-[#F3F5F8]">
              Fluid Roblox Animations Built for Millions of Players.
            </h1>

            <p className="max-w-[54ch] text-sm leading-[1.85] text-[#A1ABBB] sm:text-[15px]">
              17-year-old Roblox Animator &amp; Technical Developer. From character
              rigs and combat sequences to clean, responsive motion—helping studios
              bring games to life.{' '}
              <span className="text-[#7F8B9C]">
                (Note: Animation &amp; dev focus only; no longer taking VFX commissions.)
              </span>
            </p>

            {/* Primary CTA + Secondary Link */}
            <div className="flex flex-wrap items-center gap-5 pt-2">
              <a
                href="#commission"
                className="inline-flex items-center justify-center gap-2.5 rounded-sm bg-[#2563EB] px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-[#1D4ED8] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA] focus-visible:ring-offset-2 focus-visible:ring-offset-[#090B0E]"
              >
                Book a Commission
                <ArrowDownRight className="h-4 w-4" />
              </a>

              <a
                href="#showreel"
                className="group inline-flex items-center gap-2 py-2 text-xs font-medium uppercase tracking-wider text-[#A1ABBB] transition-colors hover:text-[#60A5FA] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] rounded-sm"
              >
                <Play className="h-3.5 w-3.5 text-[#7F8B9C] transition-colors group-hover:text-[#60A5FA]" />
                Watch Showreel
              </a>
            </div>

            {/* Trust Signal inline bar */}
            <div className="border-t border-[#1F2632] pt-6">
              <p className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs leading-relaxed text-[#A1ABBB]">
                <span>
                  Contributed to projects with{' '}
                  <strong className="font-semibold text-[#60A5FA]">6B+</strong> total
                  Roblox visits
                </span>
                <span className="text-[#2C3545]" aria-hidden="true">
                  ·
                </span>
                <span className="text-[#F3F5F8]">
                  {availability === 'open'
                    ? 'Currently Open for Commissions.'
                    : 'Commissions Waitlist Open.'}
                </span>
              </p>
            </div>
          </div>

          {/* Right column: 16:9 Featured Showreel Preview Frame */}
          <div className="lg:col-span-6">
            <div className="rounded-sm border border-[#1F2632] bg-[#12161D] p-3 sm:p-4">
              {featuredVideo ? (
                <VideoFrame
                  video={featuredVideo}
                  priority
                  onConfigureClick={
                    featuredVideo.isStarterPlaceholder ? onOpenAdmin : undefined
                  }
                />
              ) : (
                <div className="flex aspect-video w-full items-center justify-center rounded-sm border border-[#1F2632] bg-[#090B0E] p-6 text-center text-xs text-[#7F8B9C]">
                  No featured showreel configured yet. Add a video in Admin.
                </div>
              )}

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 px-1 pb-1">
                <div className="space-y-0.5">
                  <p className="font-display text-sm font-semibold text-[#F3F5F8]">
                    {featuredVideo?.title ?? 'Featured Showreel'}
                  </p>
                  <p className="text-[11px] text-[#7F8B9C]">
                    {featuredVideo
                      ? `${featuredVideo.platform} · ${featuredVideo.category}`
                      : 'Synced from Admin video list'}
                  </p>
                </div>
                <span className="rounded-sm border border-[#2C3545] bg-[#171C25] px-2.5 py-1 text-[10px] uppercase tracking-widest text-[#F3F5F8]">
                  Featured Reel
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
