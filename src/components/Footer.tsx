import { useState } from 'react';
import { ArrowUpRight, Check, Copy } from 'lucide-react';
import { DISCORD_HANDLE, YOUTUBE_CHANNEL_URL, YOUTUBE_HANDLE } from '../data/seed';
import type { AvailabilityStatus } from '../types';

interface FooterProps {
  availability: AvailabilityStatus;
  onOpenAdmin: () => void;
}

export function Footer({ availability, onOpenAdmin }: FooterProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyDiscord = async () => {
    try {
      await navigator.clipboard.writeText(DISCORD_HANDLE);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      const input = document.createElement('input');
      input.value = DISCORD_HANDLE;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    }
  };

  return (
    <footer className="bg-[#0D1015] py-16 lg:py-20">
      <div className="mx-auto max-w-[1280px] px-6 sm:px-8 lg:px-12">
        <div className="flex flex-col justify-between gap-10 border-b border-[#1F2632] pb-12 lg:flex-row lg:items-center">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2.5 rounded-sm border border-[#2C3545] bg-[#12161D] px-3.5 py-2 text-xs text-[#F3F5F8]">
              <span
                className={`h-2 w-2 rounded-full ${
                  availability === 'open' ? 'bg-[#3B82F6]' : 'bg-[#7F8B9C]'
                }`}
                aria-hidden="true"
              />
              {availability === 'open'
                ? 'Now Available — Currently at Growth Acquisitions & Willzic Productions. Open for Animation & Dev commissions.'
                : 'Commissions Currently Closed — Waitlist inquiries welcome.'}
            </div>

            <p className="max-w-[60ch] text-xs leading-relaxed text-[#7F8B9C]">
              Some older community projects (such as WingyBlox Corporation) were sold
              to new owners and made private after my involvement.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href={YOUTUBE_CHANNEL_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-sm border border-[#2C3545] bg-[#12161D] px-4 py-3.5 text-xs text-[#F3F5F8] transition-colors hover:border-[#3B82F6] hover:text-[#60A5FA]"
            >
              YouTube: <span className="font-semibold">{YOUTUBE_HANDLE}</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-[#7F8B9C]" />
            </a>

            <button
              type="button"
              onClick={handleCopyDiscord}
              className="inline-flex items-center justify-center gap-3 rounded-sm border border-[#2C3545] bg-[#12161D] px-5 py-3.5 text-xs text-[#F3F5F8] transition-colors hover:border-[#3B82F6] hover:text-[#60A5FA]"
              aria-label={`Copy Discord handle ${DISCORD_HANDLE}`}
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-[#60A5FA]" />
                  Copied: {DISCORD_HANDLE}
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4 text-[#7F8B9C]" />
                  Discord: <span className="font-semibold">{DISCORD_HANDLE}</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 text-[11px] text-[#7F8B9C]">
          <p>© {new Date().getFullYear()} Akshat · Roblox Animator &amp; Technical Developer</p>

          <button
            type="button"
            onClick={onOpenAdmin}
            className="text-[11px] tracking-wider text-[#7F8B9C]/80 transition-colors hover:text-[#60A5FA]"
          >
            Admin
          </button>
        </div>
      </div>
    </footer>
  );
}
