import { CLIENT_TESTIMONIALS, CRAFT_PILLARS } from '../data/studioData';

export function CraftAndProof() {
  return (
    <section id="craft" className="py-20 md:py-28 border-t border-white/[0.08]">
      <div className="max-w-[1360px] mx-auto px-5 sm:px-8">
        {/* Three Signature Pillars: Candid · Traditional · Cinematic */}
        <div className="max-w-2xl">
          <p className="text-xs sm:text-[13px] text-[#D8B26E] font-medium mb-3">
            Our Signature Craft · Candid · Traditional · Cinematic
          </p>
          <h2 className="font-serif font-normal text-3xl sm:text-4xl lg:text-[44px] leading-[1.12] text-[#F5F4F0]">
            Three visual disciplines moving in quiet harmony.
          </h2>
        </div>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 border-y border-white/[0.09] divide-y md:divide-y-0 md:divide-x divide-white/[0.09]">
          {CRAFT_PILLARS.map((pillar) => (
            <article
              key={pillar.title}
              className="py-8 md:px-8 first:md:pl-0 last:md:pr-0 flex flex-col justify-between"
            >
              <div>
                <p className="font-mono tabular-nums text-xs text-[#D8B26E]">{pillar.index}.</p>
                <h3 className="mt-3 font-serif text-3xl text-[#F5F4F0]">{pillar.title}</h3>
                <p className="mt-3 text-base font-medium text-[#E5E3DC] leading-snug">
                  {pillar.summary}
                </p>
                <p className="mt-3 text-[15px] leading-[1.7] text-[#9C9A93]">{pillar.detail}</p>
              </div>
            </article>
          ))}
        </div>

        {/* Adjacent Attributable Client Proof */}
        <div className="mt-16 md:mt-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs sm:text-[13px] text-[#9C9A93]">Notes from Families Across Kerala</p>
              <h3 className="mt-1 font-serif text-2xl sm:text-3xl text-[#F5F4F0]">
                Trusted with life&apos;s once-in-a-lifetime hours.
              </h3>
            </div>
            <p className="text-xs text-[#9C9A93]">
              Kochi · Trivandrum · Thrissur · Kumarakom · Calicut
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {CLIENT_TESTIMONIALS.map((item) => (
              <figure
                key={item.coupleOrClient}
                className="p-6 sm:p-7 rounded-2xl bg-[#101014] border border-white/[0.08] flex flex-col justify-between"
              >
                <blockquote className="text-[15px] leading-[1.7] text-[#D7D4CC]">
                  &ldquo;{item.quote}&rdquo;
                </blockquote>

                <figcaption className="mt-6 pt-5 border-t border-white/[0.08]">
                  <p className="text-sm font-semibold text-[#F5F4F0]">{item.coupleOrClient}</p>
                  <p className="mt-1 text-xs text-[#9C9A93]">
                    {item.occasion} · {item.city}
                  </p>
                  <p className="mt-2 text-xs text-[#D8B26E]">{item.outcome}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
