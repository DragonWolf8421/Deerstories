import { CLIENT_TESTIMONIALS, CRAFT_PILLARS } from '../data/studioData';

export function CraftAndProof() {
  return (
    <section id="craft" className="py-16 md:py-22 border-t border-white/[0.08]">
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14">
        {/* Three Signature Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 border-y border-white/[0.09] divide-y md:divide-y-0 md:divide-x divide-white/[0.09]">
          {CRAFT_PILLARS.map((pillar) => (
            <article key={pillar.title} className="py-7 md:px-8 first:md:pl-0 last:md:pr-0">
              <div className="flex items-baseline gap-3">
                <span className="font-mono tabular-nums text-xs text-[#D8B26E]">
                  {pillar.index}.
                </span>
                <h3 className="font-serif text-3xl text-[#F5F4F0]">{pillar.title}</h3>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-[#9C9A93]">{pillar.summary}</p>
            </article>
          ))}
        </div>

        {/* Attributable Client Notes */}
        <div className="mt-14">
          <div className="flex items-baseline justify-between gap-4 mb-6">
            <h2 className="font-serif font-normal text-2xl sm:text-3xl text-[#F5F4F0]">
              Client Notes
            </h2>
            <p className="text-xs text-[#9C9A93] hidden sm:block">
              Kochi · Trivandrum · Thrissur · Kumarakom · Calicut
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {CLIENT_TESTIMONIALS.map((item) => (
              <figure
                key={item.coupleOrClient}
                className="p-6 rounded-xl bg-[#0D0D11] border border-white/[0.07] flex flex-col justify-between"
              >
                <blockquote className="text-sm leading-[1.7] text-[#C8C5BD]">
                  &ldquo;{item.quote}&rdquo;
                </blockquote>

                <figcaption className="mt-5 pt-4 border-t border-white/[0.07] flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-[#F5F4F0]">{item.coupleOrClient}</p>
                    <p className="text-xs text-[#8E8C85]">
                      {item.occasion} · {item.city}
                    </p>
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
