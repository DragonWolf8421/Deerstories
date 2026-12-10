import { CLIENT_TESTIMONIALS } from '../data/studioData';

const MARQUEE_HALF = [...CLIENT_TESTIMONIALS, ...CLIENT_TESTIMONIALS];

export function CraftAndProof() {
  return (
    <section id="notes" className="py-12 md:py-16 border-t border-white/[0.08] bg-[#070709]">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-14 mb-6 flex items-baseline justify-between gap-4">
        <h2 className="font-serif font-normal text-2xl sm:text-3xl text-[#F5F4F0]">
          Client Notes
        </h2>
        <p className="text-xs text-[#9C9A93] hidden sm:block">
          Kochi · Trivandrum · Thrissur · Kumarakom · Calicut
        </p>
      </div>

      {/* Seamless Continuous Horizontal Testimonial Marquee (Pauses on Hover) */}
      <div className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 sm:w-20 bg-gradient-to-r from-[#070709] to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 sm:w-20 bg-gradient-to-l from-[#070709] to-transparent"
        />

        <div className="animate-testimonials-marquee items-stretch">
          {[0, 1].map((copyIndex) => (
            <div
              key={copyIndex}
              aria-hidden={copyIndex === 1 || undefined}
              className="flex shrink-0 items-stretch gap-4 sm:gap-5 pr-4 sm:pr-5"
            >
              {MARQUEE_HALF.map((item, idx) => (
                <figure
                  key={`${copyIndex}-${idx}-${item.coupleOrClient}`}
                  className="w-[300px] sm:w-[390px] lg:w-[440px] shrink-0 p-5 sm:p-6 rounded-xl bg-[#0D0D11] border border-white/[0.07] flex flex-col justify-between"
                >
                  <blockquote className="text-sm leading-[1.7] text-[#C8C5BD]">
                    &ldquo;{item.quote}&rdquo;
                  </blockquote>

                  <figcaption className="mt-5 pt-4 border-t border-white/[0.07]">
                    <p className="text-sm font-medium text-[#F5F4F0]">{item.coupleOrClient}</p>
                    <p className="mt-0.5 text-xs text-[#8E8C85]">
                      {item.occasion} · {item.city}
                    </p>
                  </figcaption>
                </figure>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
