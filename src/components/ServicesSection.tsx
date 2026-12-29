import { Check } from 'lucide-react';
import { DISCORD_HANDLE, PRICING_TIERS } from '../data/seed';

interface ServicesSectionProps {
  onSelectTier?: (projectTypeLabel: string) => void;
}

export function ServicesSection({ onSelectTier }: ServicesSectionProps) {
  const handleSelectPlan = (tierId: string, tierName: string, revShare: string) => {
    if (onSelectTier) {
      const mapping: Record<string, string> = {
        starter: 'Long-Term Rev-Share — Starter (2%)',
        growth: 'Long-Term Rev-Share — Growth (3%)',
        pro: 'Long-Term Rev-Share — Pro (4%)',
        'full-partner': 'Long-Term Rev-Share — Full Partner (5%)',
      };
      onSelectTier(mapping[tierId] ?? `Long-Term Rev-Share — ${tierName} (${revShare})`);
    }
    const target = document.getElementById('commission');
    target?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="services"
      className="border-b border-[#1F2632] bg-[#0D1015] py-24 lg:py-32"
    >
      <div className="mx-auto max-w-[1280px] px-6 sm:px-8 lg:px-12">
        {/* Header */}
        <div className="space-y-4">
          <p className="text-xs uppercase tracking-[0.18em] text-[#7F8B9C]">
            03 · Engagement Models
          </p>
          <h2 className="font-display text-3xl font-bold tracking-tight text-[#F3F5F8] sm:text-4xl lg:text-[2.75rem]">
            Development &amp; Animation Services
          </h2>
          <p className="max-w-[60ch] text-sm leading-relaxed text-[#A1ABBB]">
            Flexible structures built for either fast one-off animation work or
            dedicated long-term studio partnerships.
          </p>
        </div>

        {/* Short-Term Work Banner */}
        <div className="mt-12 flex flex-col justify-between gap-6 rounded-sm border border-[#2C3545] bg-[#12161D] p-7 sm:p-8 lg:flex-row lg:items-center">
          <div className="space-y-2.5">
            <span className="inline-block rounded-sm border border-[#1F2632] bg-[#171C25] px-2.5 py-1 text-[10px] uppercase tracking-[0.16em] text-[#A1ABBB]">
              Short-Term Work
            </span>
            <p className="text-sm leading-relaxed text-[#F3F5F8] sm:text-[15px]">
              <strong className="font-display font-bold">Robux Only</strong> — Quick
              animation commissions, one-off tasks, and small projects paid in Robux.
              Use the form below or message{' '}
              <span className="text-[#60A5FA]">{DISCORD_HANDLE}</span>.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              onSelectTier?.('Short-Term Animation Commission [Robux]');
              document.getElementById('commission')?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="shrink-0 rounded-sm border border-[#2C3545] bg-[#171C25] px-5 py-3 text-xs uppercase tracking-wider text-[#F3F5F8] transition-colors hover:border-[#3B82F6] hover:text-[#60A5FA]"
          >
            Request Robux Quote
          </button>
        </div>

        {/* 4-Column Revenue-Share Partnership Table */}
        <div className="mt-12 mb-5 flex items-center gap-3 text-[11px] uppercase tracking-[0.16em] text-[#7F8B9C]">
          <span>Long-Term Revenue-Share Partnerships</span>
          <span className="h-px flex-1 bg-[#1F2632]" aria-hidden="true" />
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
          {PRICING_TIERS.map((tier) => (
            <article
              key={tier.id}
              className={`relative flex h-full flex-col justify-between rounded-sm border p-7 transition-colors ${
                tier.bestFit
                  ? 'border-[#3B82F6] bg-[#171C25]'
                  : 'border-[#1F2632] bg-[#12161D] hover:border-[#2C3545]'
              }`}
            >
              <div>
                <div className="flex min-h-[28px] items-center justify-between gap-2">
                  <h3 className="font-display text-xl font-bold text-[#F3F5F8]">
                    {tier.name}
                  </h3>
                  {tier.bestFit && (
                    <span className="rounded-sm bg-[#2563EB] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-white">
                      Best Fit
                    </span>
                  )}
                </div>

                <div className="mt-6 flex items-baseline gap-2.5 border-b border-[#1F2632] pb-6">
                  <span className="text-4xl font-semibold tracking-tight text-[#60A5FA] tabular-nums">
                    {tier.revShare}
                  </span>
                  <span className="text-xs uppercase tracking-wider text-[#7F8B9C]">
                    {tier.subtitle}
                  </span>
                </div>

                <ul className="mt-6 space-y-3.5">
                  {tier.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-start gap-3 text-xs leading-relaxed text-[#A1ABBB]"
                    >
                      <Check
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#7F8B9C]"
                        aria-hidden="true"
                      />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 space-y-4 border-t border-[#1F2632] pt-5">
                <p className="text-[11px] text-[#7F8B9C]">+ {tier.contractNote}</p>
                <button
                  type="button"
                  onClick={() => handleSelectPlan(tier.id, tier.name, tier.revShare)}
                  className={`w-full rounded-sm px-4 py-3 text-xs font-medium uppercase tracking-wider transition-colors ${
                    tier.bestFit
                      ? 'bg-[#2563EB] text-white hover:bg-[#1D4ED8]'
                      : 'border border-[#2C3545] bg-[#171C25] text-[#F3F5F8] hover:border-[#3B82F6] hover:text-[#60A5FA]'
                  }`}
                >
                  Apply for {tier.name}
                </button>
              </div>
            </article>
          ))}
        </div>

        {/* Disclaimer Note */}
        <p className="mt-10 max-w-[82ch] border-l-2 border-[#2C3545] pl-5 text-xs leading-[1.8] text-[#7F8B9C]">
          Note: VFX services are no longer offered. Revenue share percentages
          represent participation in game revenue. All rates are subject to negotiation
          and individual agreement terms. Not financial or legal advice.
        </p>
      </div>
    </section>
  );
}
