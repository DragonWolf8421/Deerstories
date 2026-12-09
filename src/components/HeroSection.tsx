import { useEffect, useState } from 'react';
import { ArrowRight, ArrowDownRight } from 'lucide-react';
import { BRAND, HERO_METRICS } from '../data/studioData';
import type { HeroMediaConfig } from '../lib/studioStore';
import { MediaFrame } from './MediaFrame';

interface HeroSectionProps {
  heroMedia: HeroMediaConfig;
  startTyping: boolean;
  onReserveDate: () => void;
  onExploreServices: () => void;
}

const HERO_HEADLINE = 'For the dearest stories, framed in timeless light.';

const MARQUEE_ITEMS = [
  'Weddings',
  'Betrothal & Engagement',
  'Wedding Eve',
  'Baby Showers & Maternity',
  'Baby Shoots',
  'Model & Editorial Shoots',
  'Candid · Traditional · Cinematic',
];

export function HeroSection({
  heroMedia,
  startTyping,
  onReserveDate,
  onExploreServices,
}: HeroSectionProps) {
  const [typedCount, setTypedCount] = useState(0);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setTypedCount(HERO_HEADLINE.length);
      return;
    }

    if (!startTyping) {
      setTypedCount(0);
      return;
    }

    let current = 0;
    let intervalId: number | undefined;

    const delayId = window.setTimeout(() => {
      intervalId = window.setInterval(() => {
        current += 1;
        setTypedCount(current);
        if (current >= HERO_HEADLINE.length && intervalId !== undefined) {
          window.clearInterval(intervalId);
        }
      }, 48);
    }, 220);

    return () => {
      window.clearTimeout(delayId);
      if (intervalId !== undefined) {
        window.clearInterval(intervalId);
      }
    };
  }, [startTyping]);

  const typedText = HERO_HEADLINE.slice(0, typedCount);
  const isFinishedTyping = typedCount >= HERO_HEADLINE.length;

  return (
    <section id="top" className="relative pt-6 md:pt-8 pb-0">
      <div className="max-w-[1360px] mx-auto px-5 sm:px-8">
        {/* Cinematic Full-Width Moving Hero Stage with Typewriter Overlay */}
        <div className="relative w-full h-[64vh] min-h-[450px] max-h-[680px] rounded-2xl overflow-hidden border border-white/[0.1] bg-[#0B0B0E]">
          {/* Animated Ken Burns Moving Photograph */}
          <MediaFrame
            src={heroMedia.image}
            alt={heroMedia.imageAlt}
            fallbackTitle="Kerala Heritage Wedding"
            loading="eager"
            objectPosition={heroMedia.objectPosition}
            className="w-full h-full"
            imgClassName="animate-hero-ken-burns"
          />

          {/* Measured Contrast Scrim for Crisp Headline Legibility */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-black/88 via-black/42 to-black/28"
          />

          {/* Top Quiet Story Metadata */}
          <div className="absolute inset-x-0 top-0 p-6 sm:p-9 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-[13px] text-[#E5E3DC]/90 tracking-wide">
              <span>Wedding &amp; Editorial Photography</span>
              <span aria-hidden="true" className="text-white/35">
                ·
              </span>
              <span>{BRAND.location}</span>
              <span aria-hidden="true" className="text-white/35">
                ·
              </span>
              <span className="text-[#D8B26E]">Candid · Traditional · Cinematic</span>
            </div>

            <div className="hidden sm:flex items-center gap-2 text-xs text-[#E5E3DC]/80">
              <span className="text-[#D8B26E]">{heroMedia.featuredLabel}</span>
              <span aria-hidden="true" className="text-white/35">
                ·
              </span>
              <span>{heroMedia.featuredTitle}</span>
            </div>
          </div>

          {/* Typewriter Headline Overlaid on the Moving Image */}
          <div className="absolute inset-x-0 bottom-0 p-6 sm:p-10 lg:p-12">
            <div className="max-w-4xl">
              <h1
                aria-label={HERO_HEADLINE}
                className="font-serif font-normal text-[#F5F4F0] text-[clamp(2.25rem,5.2vw,4.75rem)] leading-[1.06] tracking-[-0.02em] drop-shadow-[0_2px_20px_rgba(0,0,0,0.45)] min-h-[2.2em]"
              >
                <span aria-hidden="true">{typedText}</span>
                <span
                  aria-hidden="true"
                  className={`inline-block align-baseline ml-1 w-[2px] h-[0.82em] bg-[#D8B26E] translate-y-[0.06em] ${
                    isFinishedTyping ? 'animate-caret-blink' : ''
                  }`}
                />
              </h1>

              <p className="sm:hidden mt-3 text-xs text-[#D8B26E]">
                {heroMedia.featuredLabel} · {heroMedia.featuredTitle}
              </p>
            </div>
          </div>
        </div>

        {/* Editorial Lead & Actions Directly Below the Moving Image */}
        <div className="mt-8 md:mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-7">
            <p className="text-base sm:text-[17px] leading-[1.72] text-[#C8C5BD] max-w-[64ch]">
              Deer Stories is a Kerala-based photography and cinema collective documenting heritage
              weddings, intimate betrothals, vibrant wedding eves, baby showers, newborn
              milestones, and contemporary editorial portraits with unhurried artistry.
            </p>
          </div>

          <div className="lg:col-span-5 flex flex-col lg:items-end gap-5">
            <div className="flex flex-wrap items-center gap-5">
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

            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#9C9A93]">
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
              <span aria-hidden="true" className="text-white/25">
                ·
              </span>
              <a
                href={BRAND.instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="text-[#B8B5AD] hover:text-[#F5F4F0] transition-colors"
              >
                {BRAND.handle}
              </a>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Studio Proof Strip */}
        <div className="mt-10 md:mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-y border-white/[0.09] divide-y sm:divide-y-0 sm:divide-x divide-white/[0.09]">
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
