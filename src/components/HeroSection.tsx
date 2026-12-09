import { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { BRAND, HERO_METRICS } from '../data/studioData';
import type { HeroMediaConfig } from '../lib/studioStore';
import { MediaFrame } from './MediaFrame';

interface HeroSectionProps {
  heroMedia: HeroMediaConfig;
  startTyping: boolean;
  onReserveDate: () => void;
}

const HERO_HEADLINE = 'For the dearest stories.';

export function HeroSection({ heroMedia, startTyping, onReserveDate }: HeroSectionProps) {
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
  const isFinishedTyping = typedCount >= HERO_HEADLINE.length;

  return (
    <section id="top" className="relative w-full">
      {/* Full-Bleed 90vh Cinematic Photography Stage */}
      <div className="relative w-full h-[90vh] min-h-[540px] max-h-[980px] overflow-hidden bg-[#070709] flex flex-col justify-end">
        {/* Moving Ken Burns Photograph */}
        <div className="absolute inset-0">
          <MediaFrame
            src={heroMedia.image}
            alt={heroMedia.imageAlt}
            fallbackTitle="Kerala Heritage Wedding"
            loading="eager"
            objectPosition={heroMedia.objectPosition}
            className="w-full h-full"
            imgClassName="animate-hero-ken-burns"
          />
        </div>

        {/* Minimal Lower Scrim — Keeps Center & Upper Frame Pure Photography */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#070709]/85 via-black/15 to-black/25"
        />

        {/* Quiet Bottom Overlay: 4-Word Headline + Single Subtle CTA */}
        <div className="relative z-10 w-full px-6 sm:px-10 lg:px-14 pb-10 sm:pb-14 lg:pb-16">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
            <h1
              aria-label={HERO_HEADLINE}
              className="font-serif font-normal text-[#F5F4F0] text-[clamp(2.5rem,5.8vw,5.25rem)] leading-[1.08] tracking-[-0.02em] drop-shadow-[0_2px_24px_rgba(0,0,0,0.45)] min-h-[1.15em]"
            >
              <span aria-hidden="true">{typedText}</span>
              <span
                aria-hidden="true"
                className={`inline-block align-baseline ml-1 w-[2px] h-[0.78em] bg-[#D8B26E] translate-y-[0.06em] ${
                  isFinishedTyping ? 'animate-caret-blink' : ''
                }`}
              />
            </h1>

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

      {/* Compact Single-Line Stats Strip */}
      <div className="w-full border-y border-white/[0.08] bg-[#070709]">
        <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14 py-3.5 flex flex-wrap items-center justify-center sm:justify-between gap-x-6 gap-y-2 text-xs sm:text-[13px] text-[#B8B5AD]">
          {HERO_METRICS.map((metric, idx) => (
            <div key={metric.label} className="inline-flex items-center gap-2 whitespace-nowrap">
              <span className="font-mono tabular-nums font-medium text-[#F5F4F0]">
                {metric.value}
              </span>
              <span className="text-[#8E8C85]">{metric.label}</span>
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
