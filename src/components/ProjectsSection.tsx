import { useMemo, useState } from 'react';
import { ArrowUpRight, Lock } from 'lucide-react';
import { CURRENT_ROLES, PROJECTS } from '../data/seed';
import type { ProjectCategory, ProjectItem } from '../types';

type TabFilter = 'All' | ProjectCategory;

const TABS: TabFilter[] = ['All', 'Animation', 'Engineering', 'Past Credits'];

export function ProjectsSection() {
  const [activeTab, setActiveTab] = useState<TabFilter>('All');

  const leadProject = useMemo(
    () => PROJECTS.find((p) => p.isFeatured) ?? null,
    []
  );

  const visibleGridProjects = useMemo(() => {
    if (activeTab === 'All') {
      return PROJECTS.filter((p) => !p.isFeatured);
    }
    return PROJECTS.filter((p) => p.category === activeTab);
  }, [activeTab]);

  const showLeadBanner = activeTab === 'All' && leadProject !== null;

  return (
    <section
      id="projects"
      className="border-b border-[#1F2632] bg-[#090B0E] py-24 lg:py-32"
    >
      <div className="mx-auto max-w-[1280px] px-6 sm:px-8 lg:px-12">
        {/* Header + Filter Tabs */}
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div className="space-y-4">
            <p className="text-xs uppercase tracking-[0.18em] text-[#7F8B9C]">
              02 · Track Record
            </p>
            <h2 className="font-display text-3xl font-bold tracking-tight text-[#F3F5F8] sm:text-4xl lg:text-[2.75rem]">
              Contributed Projects
            </h2>
            <p className="max-w-[58ch] text-sm leading-relaxed text-[#A1ABBB]">
              Animation leads first, followed by engineering credits across flagship
              Roblox titles and archived past credits.
            </p>
          </div>

          <div
            className="flex flex-wrap gap-2"
            role="tablist"
            aria-label="Filter contributed projects"
          >
            {TABS.map((tab) => {
              const isActive = activeTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab)}
                  className={`rounded-sm border px-4 py-2 text-[11px] uppercase tracking-wider transition-colors ${
                    isActive
                      ? 'border-[#3B82F6] bg-[#171C25] text-[#60A5FA]'
                      : 'border-[#1F2632] bg-[#12161D] text-[#A1ABBB] hover:border-[#2C3545] hover:text-[#F3F5F8]'
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>
        </div>

        {/* Currently Working With */}
        <div className="mt-14">
          <div className="mb-4 flex items-center gap-3 text-[11px] uppercase tracking-[0.16em] text-[#7F8B9C]">
            <span>Currently Working At</span>
            <span className="h-px flex-1 bg-[#1F2632]" aria-hidden="true" />
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {CURRENT_ROLES.map((studio) => (
              <article
                key={studio.id}
                className="flex h-full flex-col justify-between rounded-sm border border-[#2C3545] bg-[#12161D] p-6 sm:p-8 transition-colors hover:border-[#3B82F6]"
              >
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-sm border border-[#2C3545] bg-[#171C25] px-2.5 py-1 text-[10px] uppercase tracking-wider text-[#F3F5F8]">
                      {studio.role}
                    </span>
                    <span className="inline-flex items-center gap-2 text-[10px] uppercase tracking-wider text-[#A1ABBB]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#3B82F6]" aria-hidden="true" />
                      {studio.statusLabel}
                    </span>
                  </div>

                  <div className="space-y-2">
                    <h3 className="font-display text-2xl font-bold tracking-tight text-[#F3F5F8]">
                      {studio.organization}
                    </h3>
                    <p className="text-xs leading-[1.8] text-[#A1ABBB]">
                      {studio.description}
                    </p>
                  </div>
                </div>

                <div className="mt-6 border-t border-[#1F2632] pt-4">
                  <a
                    href={studio.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-[#A1ABBB] transition-colors hover:text-[#60A5FA]"
                  >
                    Visit Website
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* Lead / Featured Animation Project */}
        {showLeadBanner && leadProject && (
          <div className="mt-12">
            <div className="mb-4 flex items-center gap-3 text-[11px] uppercase tracking-[0.16em] text-[#7F8B9C]">
              <span>Lead Animation Credit</span>
              <span className="h-px flex-1 bg-[#1F2632]" aria-hidden="true" />
            </div>
            <LeadProjectCard project={leadProject} />
          </div>
        )}

        {/* Section divider label when showing All */}
        {activeTab === 'All' && (
          <div className="mt-14 mb-6 flex items-center gap-3 text-[11px] uppercase tracking-[0.16em] text-[#7F8B9C]">
            <span>Major Scale, Engineering &amp; Past Credits</span>
            <span className="h-px flex-1 bg-[#1F2632]" aria-hidden="true" />
          </div>
        )}

        {/* Bento / Clean Project Grid */}
        <div
          className={`grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 ${
            activeTab !== 'All' ? 'mt-14' : ''
          }`}
        >
          {visibleGridProjects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      </div>
    </section>
  );
}

function LeadProjectCard({ project }: { project: ProjectItem }) {
  return (
    <article className="grid grid-cols-1 gap-8 rounded-sm border border-[#2C3545] bg-[#12161D] p-7 sm:p-10 lg:grid-cols-12 lg:items-center">
      <div className="space-y-5 lg:col-span-8">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="rounded-sm border border-[#2C3545] bg-[#171C25] px-3 py-1 text-[10px] uppercase tracking-wider text-[#F3F5F8]">
            Featured Animation Project
          </span>
          <span className="rounded-sm border border-[#1F2632] bg-[#0D1015] px-3 py-1 text-[10px] uppercase tracking-wider text-[#A1ABBB]">
            {project.role}
          </span>
          {project.note && (
            <span className="text-[11px] text-[#7F8B9C]">· {project.note}</span>
          )}
        </div>

        <h3 className="font-display text-2xl font-bold tracking-tight text-[#F3F5F8] sm:text-3xl lg:text-4xl">
          {project.name}
        </h3>

        <p className="max-w-[60ch] text-sm leading-[1.8] text-[#A1ABBB]">
          {project.description}
        </p>
      </div>

      <div className="flex flex-col items-start gap-6 border-t border-[#1F2632] pt-6 lg:col-span-4 lg:items-end lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0 lg:text-right">
        <div>
          <p className="text-[10px] uppercase tracking-[0.18em] text-[#7F8B9C]">
            Total Visits
          </p>
          <p className="mt-1.5 text-2xl font-semibold tracking-tight text-[#60A5FA] sm:text-3xl tabular-nums">
            {project.visitsFormatted}
          </p>
        </div>

        {project.robloxUrl && (
          <a
            href={project.robloxUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-sm border border-[#2C3545] bg-[#171C25] px-4 py-2.5 text-xs uppercase tracking-wider text-[#F3F5F8] transition-colors hover:border-[#3B82F6] hover:text-[#60A5FA]"
          >
            Open on Roblox
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        )}
      </div>
    </article>
  );
}

function ProjectCard({ project }: { project: ProjectItem }) {
  return (
    <article className="flex h-full flex-col justify-between rounded-sm border border-[#1F2632] bg-[#12161D] p-6 sm:p-7 transition-colors hover:border-[#2C3545]">
      <div className="space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[10px] uppercase tracking-[0.16em] text-[#7F8B9C]">
              {project.isPrivateSold ? 'Status' : 'Visits'}
            </p>
            <p
              className={`mt-1 text-lg font-semibold tracking-tight tabular-nums sm:text-xl ${
                project.visits !== null ? 'text-[#60A5FA]' : 'text-[#A1ABBB]'
              }`}
            >
              {project.visitsFormatted}
            </p>
          </div>

          <span className="rounded-sm border border-[#1F2632] bg-[#171C25] px-2.5 py-1 text-[10px] uppercase tracking-wider text-[#A1ABBB]">
            {project.category}
          </span>
        </div>

        <div className="space-y-2.5">
          <h3 className="font-display text-xl font-bold leading-snug text-[#F3F5F8]">
            {project.name}
          </h3>

          <p className="inline-block rounded-sm border border-[#1F2632] bg-[#0D1015] px-2.5 py-1 text-[11px] text-[#A1ABBB]">
            {project.role}
          </p>

          <p className="pt-1 text-xs leading-[1.75] text-[#A1ABBB]">
            {project.description}
          </p>

          {project.note && (
            <p className="text-[11px] italic leading-relaxed text-[#7F8B9C]">
              {project.note}
            </p>
          )}
        </div>
      </div>

      <div className="mt-7 border-t border-[#1F2632] pt-4">
        {project.robloxUrl ? (
          <a
            href={project.robloxUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-[#A1ABBB] transition-colors hover:text-[#60A5FA]"
          >
            Open on Roblox
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        ) : (
          <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-[#7F8B9C]">
            <Lock className="h-3 w-3" />
            Sold &amp; Private
          </span>
        )}
      </div>
    </article>
  );
}
