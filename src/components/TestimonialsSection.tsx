import { TESTIMONIALS } from '../data/seed';

export function TestimonialsSection() {
  return (
    <section
      id="feedback"
      className="border-b border-[#1F2632] bg-[#0D1015] py-24 lg:py-32"
    >
      <div className="mx-auto max-w-[1280px] px-6 sm:px-8 lg:px-12">
        <div className="space-y-4">
          <p className="text-xs uppercase tracking-[0.18em] text-[#7F8B9C]">
            05 · Client Notes
          </p>
          <h2 className="font-display text-3xl font-bold tracking-tight text-[#F3F5F8] sm:text-4xl lg:text-[2.75rem]">
            Client Feedback
          </h2>
          <p className="max-w-[54ch] text-sm leading-relaxed text-[#A1ABBB]">
            Direct feedback from developers, project leads, and studios worked with on
            Roblox commissions and fixes.
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-2">
          {TESTIMONIALS.map((item) => (
            <figure
              key={item.id}
              className="flex h-full flex-col justify-between rounded-sm border border-[#1F2632] bg-[#12161D] p-8 sm:p-9 transition-colors hover:border-[#2C3545]"
            >
              <blockquote className="text-sm leading-[1.9] text-[#F3F5F8] sm:text-[15px]">
                “{item.quote}”
              </blockquote>

              <figcaption className="mt-8 flex items-center gap-3 border-t border-[#1F2632] pt-5">
                <span className="h-px w-6 bg-[#2C3545]" aria-hidden="true" />
                <span className="text-xs font-medium tracking-wide text-[#A1ABBB]">
                  {item.author}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
