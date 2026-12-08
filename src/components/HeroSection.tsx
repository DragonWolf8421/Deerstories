import { ArrowRight, ArrowDownRight } from 'lucide-react';
import { BRAND, HERO_METRICS } from '../data/studioData';
import { MediaFrame } from './MediaFrame';

interface HeroSectionProps {
  onReserveDate: () => void;
  onExploreServices: () => void;
}

const MARQUEE_ITEMS = [
  'Weddings',
  'Betrothal & Engagement',
  'Wedding Eve',
  'Baby Showers & Maternity',
  'Baby Shoots',
  'Model & Editorial Shoots',
  'Candid · Traditional · Cinematic',
];

export function HeroSection({ onReserveDate, onExploreServices }: HeroSectionProps) {
  return (
    <section id="top" className="relative pt-10 md:pt-14 pb-0">
      <div className="max-w-[1360px] mx-auto px-5 sm:px-8">
        {/* Balanced 2-Column Split-Screen Editorial Hero */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Left Typographic Hierarchy */}
          <div className="lg:col-span-6 flex flex-col justify-between py-4 lg:py-8">
            <div>
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-[13px] text-[#9C9A93] tracking-wide mb-6">
                <span>Wedding &amp; Editorial Photography</span>
                <span aria-hidden="true" className="text-white/25">
                  ·
                </span>
                <span>{BRAND.location}</span>
                <span aria-hidden="true" className="text-white/25">
                  ·
                </span>
                <span className="text-[#D8B26E]">Candid · Traditional · Cinematic</span>
              </div>

              <h1 className="font-serif font-normal text-[#F5F4F0] text-[clamp(2.5rem,4.6vw,4.25rem)] leading-[1.06] tracking-[-0.02em] max-w-2xl">
                For the dearest stories, framed in timeless light.
              </h1>

              <p className="mt-6 text-[15px] sm:text-base leading-[1.7] text-[#B8B5AD] max-w-[54ch]">
                Deer Stories is a Kerala-based photography and cinema collective documenting
                heritage weddings, intimate betrothals, vibrant wedding eves, baby showers,
                newborn milestones, and contemporary editorial portraits with unhurried artistry.
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-6">
                <button
                  type="button"
                  onClick={onReserveDate}
                  className="inline-flex items-center justify-center gap-2.5 min-h-[48px] px-7 py-3 text-sm font-semibold text-[#070709] bg-[#D8B26E] hover:bg-[#E4C284] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5F4F0] focus-visible:ring-offset-2 focus-visible:ring-offset-[#070709]"
                >
                  <span>Reserve Your Date</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={onExploreServices}
                  className="inline-flex items-center gap-2 min-h-[44px] text-sm font-medium text-[#E5E3DC] hover:text-[#D8B26E] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B26E] rounded-sm"
                >
                  <span>Explore All Services</span>
                  <ArrowDownRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Quiet Editorial Footer Note inside Left Hero Column */}
            <div className="mt-12 pt-6 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-4 text-xs text-[#9C9A93]">
              <div className="flex flex-wrap items-center gap-2">
                <span>Direct Studio Desk</span>
                <span aria-hidden="true" className="text-white/25">
                  ·
                </span>
                <a
                  href={`tel:+${BRAND.phones[0].raw}`}
                  className="font-mono tabular-nums text-[#E5E3DC] hover:text-[#D8B26E] transition-colors"
                >
                  {BRAND.phones[0].display}
                </a>
                <span aria-hidden="true" className="text-white/25">
                  /
                </span>
                <a
                  href={`tel:+${BRAND.phones[1].raw}`}
                  className="font-mono tabular-nums text-[#E5E3DC] hover:text-[#D8B26E] transition-colors"
                >
                  {BRAND.phones[1].display}
                </a>
              </div>
              <a
                href={BRAND.instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="text-[#B8B5AD] hover:text-[#F5F4F0] transition-colors"
              >
                Instagram {BRAND.handle}
              </a>
            </div>
          </div>

          {/* Right Full-Height Matching Visual Anchor */}
          <div className="lg:col-span-6 flex">
            <div className="relative w-full rounded-2xl overflow-hidden border border-white/[0.09] min-h-[380px] sm:min-h-[480px] lg:min-h-[580px] lg:h-full group">
              <MediaFrame
                src="/src/assets/images/kerala_wedding_hero_1796748334011.jpg"
                alt="Kerala bride in ivory gold kasavu saree and groom laughing beneath carved teakwood courtyard arches"
                fallbackTitle="Kerala Heritage Wedding"
                loading="eager"
                objectPosition="center 25%"
                className="w-full h-full"
                imgClassName="group-hover:scale-[1.02]"
              />
              {/* Measured Contrast Scrim for Subtle Editorial Caption */}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent p-6 sm:p-7">
                <p className="text-xs text-[#D8B26E] font-medium">Featured Story · Fort Kochi</p>
                <p className="font-serif text-xl sm:text-2xl text-[#F5F4F0] mt-1">
                  Devika &amp; Arjun — Heritage Courtyard Muhurtham
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Studio Proof Strip Below Split */}
        <div className="mt-10 md:mt-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-y border-white/[0.09] divide-y sm:divide-y-0 sm:divide-x divide-white/[0.09]">
          {HERO_METRICS.map((metric) => (
            <div key={metric.label} className="py-6 sm:px-6 first:sm:pl-0 last:sm:pr-0">
              <p className="font-mono tabular-nums text-2xl sm:text-[26px] font-medium text-[#F5F4F0] tracking-tight">
                {metric.value}
              </p>
              <p className="mt-1 text-sm font-medium text-[#E5E3DC]">{metric.label}</p>
              <p className="mt-1 text-xs text-[#9C9A93] leading-relaxed">{metric.detail}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Subtle Editorial Marquee Divider */}
      <div
        aria-hidden="true"
        className="mt-12 md:mt-16 py-4 border-b border-white/[0.07] bg-[#0B0B0E] overflow-hidden select-none"
      >
        <div className="animate-editorial-marquee flex items-center gap-8 text-sm text-[#9C9A93]">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
            <div key={`${item}-${idx}`} className="flex items-center gap-8 shrink-0">
              <span className="font-serif italic text-lg text-[#C7C4BC]">{item}</span>
              <span className="text-[#D8B26E]/60">·</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
