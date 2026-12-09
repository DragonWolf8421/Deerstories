import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { BRAND } from '../data/studioData';

interface IntroLoaderProps {
  onComplete?: () => void;
}

const LUXURY_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];
const CURTAIN_EASE: [number, number, number, number] = [0.76, 0, 0.24, 1];

export function IntroLoader({ onComplete }: IntroLoaderProps) {
  const prefersReducedMotion = useReducedMotion();
  const [visible, setVisible] = useState(!prefersReducedMotion);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    if (prefersReducedMotion) {
      setVisible(false);
      onCompleteRef.current?.();
      return;
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const timer = window.setTimeout(() => {
      setVisible(false);
      document.body.style.overflow = prevOverflow;
      onCompleteRef.current?.();
    }, 1750);

    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = prevOverflow;
    };
  }, [prefersReducedMotion]);

  const dismissNow = () => {
    setVisible(false);
    document.body.style.overflow = '';
    onCompleteRef.current?.();
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="deer-stories-intro"
          initial={{ y: '0%' }}
          exit={{
            y: '-100%',
            transition: { duration: 0.72, ease: CURTAIN_EASE },
          }}
          onClick={dismissNow}
          role="presentation"
          className="fixed inset-0 z-50 bg-[#050507] flex flex-col items-center justify-center px-6 select-none cursor-pointer"
        >
          {/* Ambient radial champagne glow behind the emblem */}
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.3 } }}
            transition={{ duration: 0.9, ease: LUXURY_EASE }}
            className="pointer-events-none absolute w-72 h-72 sm:w-96 sm:h-96 rounded-full"
            style={{
              background:
                'radial-gradient(circle, rgba(216,178,110,0.16) 0%, rgba(216,178,110,0.03) 48%, rgba(5,5,7,0) 72%)',
            }}
          />

          {/* Center Emblem + Precision Aperture Frame */}
          <motion.div
            exit={{
              opacity: 0,
              y: -24,
              transition: { duration: 0.38, ease: LUXURY_EASE },
            }}
            className="relative flex flex-col items-center"
          >
            <div className="relative w-28 h-28 sm:w-32 sm:h-32 flex items-center justify-center">
              {/* Thin precision aperture circle */}
              <svg
                aria-hidden="true"
                viewBox="0 0 128 128"
                className="absolute inset-0 w-full h-full -rotate-90"
              >
                <circle
                  cx="64"
                  cy="64"
                  r="60"
                  fill="none"
                  stroke="rgba(255,255,255,0.08)"
                  strokeWidth="1"
                />
                <motion.circle
                  cx="64"
                  cy="64"
                  r="60"
                  fill="none"
                  stroke="#D8B26E"
                  strokeWidth="1.25"
                  strokeLinecap="round"
                  initial={{ pathLength: 0, opacity: 0.4 }}
                  animate={{ pathLength: 1, opacity: 0.9 }}
                  transition={{ duration: 1.05, ease: LUXURY_EASE }}
                />
              </svg>

              {/* Official Deer Stories Emblem */}
              <motion.img
                src={BRAND.logoSrc}
                alt="Deer Stories"
                referrerPolicy="no-referrer"
                initial={{ opacity: 0, scale: 0.82, filter: 'blur(6px)' }}
                animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                transition={{ duration: 0.8, delay: 0.12, ease: LUXURY_EASE }}
                className="w-16 h-16 sm:w-[74px] sm:h-[74px] object-contain mix-blend-screen"
              />
            </div>

            {/* Expanding Minimalist Hairline */}
            <motion.div
              aria-hidden="true"
              initial={{ scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{ duration: 0.7, delay: 0.45, ease: LUXURY_EASE }}
              className="mt-7 w-24 h-px bg-gradient-to-r from-transparent via-[#D8B26E]/80 to-transparent origin-center"
            />

            {/* Masked Wordmark Reveal */}
            <div className="mt-5 overflow-hidden">
              <motion.p
                initial={{ y: '100%', opacity: 0 }}
                animate={{ y: '0%', opacity: 1 }}
                transition={{ duration: 0.7, delay: 0.52, ease: LUXURY_EASE }}
                className="font-serif text-3xl sm:text-4xl font-normal tracking-tight text-[#F5F4F0]"
              >
                {BRAND.name}
              </motion.p>
            </div>

            {/* Subtle Tagline Reveal */}
            <div className="mt-2 overflow-hidden">
              <motion.p
                initial={{ y: '100%', opacity: 0 }}
                animate={{ y: '0%', opacity: 1 }}
                transition={{ duration: 0.65, delay: 0.72, ease: LUXURY_EASE }}
                className="font-serif italic text-base sm:text-lg text-[#B8B5AD]"
              >
                &ldquo;{BRAND.tagline}&rdquo;
              </motion.p>
            </div>
          </motion.div>

          {/* Subtle Skip Affordance at Bottom */}
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.55 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, delay: 0.6 }}
            className="absolute bottom-8 text-xs text-[#9C9A93] tracking-wide"
          >
            Tap anywhere to enter
          </motion.span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
