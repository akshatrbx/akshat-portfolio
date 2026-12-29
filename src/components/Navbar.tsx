import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { AvailabilityStatus } from '../types';

interface NavbarProps {
  availability: AvailabilityStatus;
  onOpenAdmin: () => void;
}

const NAV_ITEMS = [
  { id: 'showreel', label: 'Showreel' },
  { id: 'projects', label: 'Projects' },
  { id: 'services', label: 'Services' },
  { id: 'feedback', label: 'Feedback' },
];

export function Navbar({ availability, onOpenAdmin }: NavbarProps) {
  const [activeId, setActiveId] = useState<string>('showreel');
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const sections = NAV_ITEMS.map((item) => document.getElementById(item.id)).filter(
      (el): el is HTMLElement => el !== null
    );
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: '-25% 0px -60% 0px', threshold: [0.1, 0.25, 0.5] }
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  const handleNavClick = (id: string) => {
    setActiveId(id);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#1F2632] bg-[#0D1015]/95 backdrop-blur-md">
      <div className="mx-auto flex h-18 max-w-[1280px] items-center justify-between px-6 sm:px-8 lg:px-12">
        <a
          href="#top"
          className="group flex items-center gap-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] rounded-sm"
        >
          <span className="font-display text-lg font-bold tracking-tight text-[#F3F5F8]">
            AKSHAT
          </span>
          <span className="hidden h-4 w-px bg-[#2C3545] sm:inline-block" aria-hidden="true" />
          <span className="hidden text-xs text-[#7F8B9C] transition-colors group-hover:text-[#A1ABBB] sm:inline-block">
            dev.akshat
          </span>
        </a>

        <nav className="hidden items-center gap-8 md:flex" aria-label="Primary Navigation">
          {NAV_ITEMS.map((item) => {
            const isActive = activeId === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={() => handleNavClick(item.id)}
                className={`relative py-2 text-xs tracking-wide uppercase transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] rounded-sm ${
                  isActive
                    ? 'text-[#60A5FA]'
                    : 'text-[#A1ABBB] hover:text-[#F3F5F8]'
                }`}
              >
                {item.label}
                <span
                  className={`absolute inset-x-0 -bottom-[1px] h-[2px] transition-opacity ${
                    isActive ? 'bg-[#3B82F6] opacity-100' : 'opacity-0'
                  }`}
                  aria-hidden="true"
                />
              </a>
            );
          })}
        </nav>

        <div className="hidden items-center gap-4 md:flex">
          <span className="flex items-center gap-2 rounded-sm border border-[#1F2632] bg-[#12161D] px-3 py-1.5 text-[11px] text-[#A1ABBB]">
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                availability === 'open' ? 'bg-[#3B82F6]' : 'bg-[#7F8B9C]'
              }`}
              aria-hidden="true"
            />
            {availability === 'open' ? 'Open' : 'Waitlist'}
          </span>

          <a
            href="#commission"
            className="inline-flex items-center justify-center rounded-sm bg-[#2563EB] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#1D4ED8] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D1015]"
          >
            Book a Commission
          </a>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          className="inline-flex h-10 w-10 items-center justify-center rounded-sm border border-[#1F2632] bg-[#12161D] text-[#A1ABBB] transition-colors hover:border-[#2C3545] hover:text-[#F3F5F8] md:hidden"
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-[#1F2632] bg-[#0D1015] md:hidden">
          <nav className="mx-auto flex max-w-[1280px] flex-col gap-1 px-6 py-5 sm:px-8" aria-label="Mobile Navigation">
            {NAV_ITEMS.map((item) => {
              const isActive = activeId === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={() => handleNavClick(item.id)}
                  className={`rounded-sm px-3 py-3 text-xs uppercase tracking-wider transition-colors ${
                    isActive
                      ? 'bg-[#12161D] text-[#60A5FA]'
                      : 'text-[#A1ABBB] hover:bg-[#12161D] hover:text-[#F3F5F8]'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenAdmin();
              }}
              className="rounded-sm px-3 py-3 text-left text-xs uppercase tracking-wider text-[#7F8B9C] transition-colors hover:bg-[#12161D] hover:text-[#F3F5F8]"
            >
              Admin
            </button>
            <a
              href="#commission"
              onClick={() => setMobileOpen(false)}
              className="mt-3 inline-flex items-center justify-center rounded-sm bg-[#2563EB] px-4 py-3 text-xs font-medium text-white transition-colors hover:bg-[#1D4ED8]"
            >
              Book a Commission
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
