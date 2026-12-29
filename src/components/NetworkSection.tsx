import { NETWORK_CONTACTS } from '../data/seed';

export function NetworkSection() {
  return (
    <section
      id="network"
      className="border-b border-[#1F2632] bg-[#090B0E] py-20 lg:py-24"
    >
      <div className="mx-auto max-w-[1280px] px-6 sm:px-8 lg:px-12">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="space-y-3">
            <p className="text-xs uppercase tracking-[0.18em] text-[#7F8B9C]">
              06 · Network
            </p>
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#F3F5F8] sm:text-3xl">
              My Guys
            </h2>
          </div>
          <p className="text-xs text-[#7F8B9C]">
            Trusted founders, managers, and devs across Roblox.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {NETWORK_CONTACTS.map((person) => (
            <div
              key={person.id}
              className="flex items-center justify-between gap-4 rounded-sm border border-[#1F2632] bg-[#12161D] px-6 py-5 transition-colors hover:border-[#2C3545]"
            >
              <span className="font-display text-base font-bold text-[#F3F5F8]">
                {person.name}
              </span>
              <span className="text-right text-[11px] text-[#A1ABBB]">
                {person.org ? `${person.role} @ ${person.org}` : person.role}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
