import { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { BRAND, HERO_METRICS } from '../data/studioData';
import type { HeroMediaConfig } from '../lib/studioStore';
import { MediaFrame } from './MediaFrame';

interface HeroSectionProps {
  heroMedia: HeroMediaConfig | null;
  isLoading: boolean;
  startTyping: boolean;
  onReserveDate: () => void;
}

const HERO_HEADLINE = 'For the dearest stories.';

export function HeroSection({
  heroMedia,
  isLoading,
  startTyping,
  onReserveDate,
}: HeroSectionProps) {
  const [typedCount, setTypedCount] = useState(0);
  const [heroImageReady, setHeroImageReady] = useState(false);

  useEffect(() => {
    setHeroImageReady(false);
  }, [heroMedia?.image]);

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
      }, 54);
    }, 220);

    return () => {
      window.clearTimeout(delayId);
      if (intervalId !== undefined) {
        window.clearInterval(intervalId);
      }
    };
  }, [startTyping]);

  const typedText = HERO_HEADLINE.slice(0, typedCount);
  const showStoryNote = typedCount >= Math.floor(HERO_HEADLINE.length * 0.75);

  return (
    <section id="top" className="relative w-full">
      {/* Full-Bleed Cinematic Photography Stage (75vh mobile so CTA stays above the fold, 90vh desktop) */}
      <div className="relative w-full h-[75vh] min-h-[460px] sm:h-[90vh] sm:min-h-[540px] max-h-[980px] overflow-hidden bg-neutral-950 flex flex-col justify-between">
        {/* Clean Dark Skeleton Mask Until Live Hero Media Resolves & Decodes */}
        {(!heroMedia || isLoading || !heroImageReady) && (
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-neutral-950 skeleton-shimmer"
          />
        )}

        {/* Moving Ken Burns Photograph: Never Mounted Before Live Admin Data Resolves */}
        {heroMedia && !isLoading && (
          <div
            className={`absolute inset-0 max-md:scale-[1.15] max-md:origin-[50%_62%] md:scale-100 md:origin-center transition-opacity duration-700 ease-out ${
              heroImageReady ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <MediaFrame
              src={heroMedia.image}
              alt={heroMedia.imageAlt}
              fallbackTitle="Kerala Heritage Wedding"
              loading="eager"
              onLoaded={() => setHeroImageReady(true)}
              objectPosition={
                heroMedia.objectPosition &&
                ![
                  'center 25%',
                  'center 20%',
                  'center 65%',
                  '50% 62%',
                  '50% 25%',
                ].includes(heroMedia.objectPosition)
                  ? heroMedia.objectPosition
                  : undefined
              }
              className="w-full h-full"
              imgClassName="animate-hero-ken-burns max-md:object-[50%_62%] md:object-[50%_25%]"
            />
          </div>
        )}

        {/* Smooth Multi-Stop Vertical Scrim (Top Vignette for Eyebrow + Seamless Melt into #070709 Below) */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(to_top,#070709_0%,rgba(7,7,9,0.84)_22%,rgba(7,7,9,0.40)_44%,rgba(7,7,9,0.08)_66%,rgba(7,7,9,0.22)_84%,rgba(7,7,9,0.52)_100%)]"
        />

        {/* Subtle Top-Left Eyebrow for Intentional Top-to-Bottom Balance */}
        <div className="relative z-10 w-full px-5 sm:px-10 lg:px-14 pt-5 sm:pt-8 flex items-center justify-between gap-4">
          <p className="text-[11px] sm:text-xs font-medium tracking-[0.14em] text-[#D8B26E] drop-shadow-[0_1px_10px_rgba(0,0,0,0.65)]">
            Capturing happiness in frames
          </p>
          <p className="hidden sm:block text-xs text-[#E5E3DC]/75 tracking-wide">
            {BRAND.location}
          </p>
        </div>

        {/* Quiet Bottom Overlay: 4-Word Headline, Concise Note & Single Subtle CTA */}
        <div className="relative z-10 w-full px-5 sm:px-10 lg:px-14 pb-6 sm:pb-14 lg:pb-16">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 sm:gap-6">
            <div className="space-y-1.5 sm:space-y-2.5 max-w-2xl">
              <h1
                aria-label={HERO_HEADLINE}
                className="font-serif font-normal text-[#F5F4F0] text-[clamp(2.25rem,5.8vw,5.25rem)] leading-[1.06] tracking-[-0.02em] drop-shadow-[0_2px_24px_rgba(0,0,0,0.45)] min-h-[1.12em]"
              >
                <span aria-hidden="true">{typedText}</span>
              </h1>

              <p
                className={`text-xs sm:text-sm leading-relaxed text-[#E5E3DC]/90 max-w-[60ch] transition-opacity duration-[1200ms] ease-out ${
                  showStoryNote ? 'opacity-100' : 'opacity-0'
                }`}
              >
                Based in Kerala, Deer Stories is a team of photographers and visual artists who
                love turning everyday joy and big life moments into lasting frames. From weddings
                and family gatherings to quiet portraits, etch your happy story with us.
              </p>
            </div>

            <button
              type="button"
              onClick={onReserveDate}
              className="self-start sm:self-end inline-flex items-center justify-center gap-2.5 min-h-[44px] px-6 py-2.5 text-sm font-medium text-[#F5F4F0] bg-black/30 hover:bg-[#D8B26E] hover:text-[#070709] border border-white/30 hover:border-[#D8B26E] backdrop-blur-sm rounded-lg transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B26E]"
            >
              <span>Reserve a Date</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Compact Stats Strip: Clean Centered 2x2 Grid on Mobile, Single-Line Strip on Desktop */}
      <div className="w-full border-b border-white/[0.08] bg-[#070709]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-10 lg:px-14 py-4 sm:py-3.5 grid grid-cols-2 sm:flex sm:flex-row sm:items-center sm:justify-between gap-y-4 gap-x-4 sm:gap-x-6 text-xs sm:text-[13px] text-[#B8B5AD]">
          {HERO_METRICS.map((metric, idx) => (
            <div
              key={metric.label}
              className="flex flex-col sm:flex-row items-center justify-center text-center sm:text-left gap-0.5 sm:gap-2 whitespace-nowrap"
            >
              <span className="font-mono tabular-nums font-medium text-[#F5F4F0] text-sm sm:text-[13px]">
                {metric.value}
              </span>
              <span className="text-[#8E8C85] text-[11px] sm:text-[13px]">{metric.label}</span>
              {idx < HERO_METRICS.length - 1 && (
                <span aria-hidden="true" className="hidden lg:inline ml-4 text-white/20">
                  ·
                </span>
              )}
            </div>
          ))}
          <a
            href={`tel:+${BRAND.phones[0].raw}`}
            className="hidden xl:inline-flex items-center gap-2 font-mono tabular-nums text-[#D8B26E] hover:text-[#F5F4F0] transition-colors whitespace-nowrap"
          >
            {BRAND.phones[0].display}
          </a>
        </div>
      </div>
    </section>
  );
}
