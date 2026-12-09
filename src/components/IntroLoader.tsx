import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { BRAND } from '../data/studioData';

interface IntroLoaderProps {
  onComplete?: () => void;
}

const LUXURY_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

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
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            transition: { duration: 1.25, ease: [0.22, 1, 0.36, 1] },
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
            exit={{ opacity: 0, transition: { duration: 1.0, ease: [0.22, 1, 0.36, 1] } }}
            transition={{ duration: 0.9, ease: LUXURY_EASE }}
            className="pointer-events-none absolute w-72 h-72 sm:w-96 sm:h-96 rounded-full"
            style={{
              background:
                'radial-gradient(circle, rgba(216,178,110,0.16) 0%, rgba(216,178,110,0.03) 48%, rgba(5,5,7,0) 72%)',
            }}
          />

          {/* Center Wordmark Reveal */}
          <motion.div
            exit={{
              opacity: 0,
              scale: 1.02,
              transition: { duration: 0.95, ease: [0.22, 1, 0.36, 1] },
            }}
            className="relative flex flex-col items-center"
          >
            {/* Official Deer Stories Wordmark */}
            <motion.img
              src={BRAND.logoSrc}
              alt="Deer Stories"
              referrerPolicy="no-referrer"
              initial={{ opacity: 0, scale: 0.9, filter: 'blur(8px)' }}
              animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
              transition={{ duration: 0.9, delay: 0.1, ease: LUXURY_EASE }}
              className="w-72 sm:w-96 md:w-[420px] h-auto object-contain mix-blend-screen"
            />

            {/* Expanding Minimalist Hairline */}
            <motion.div
              aria-hidden="true"
              initial={{ scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{ duration: 0.75, delay: 0.48, ease: LUXURY_EASE }}
              className="mt-6 w-28 h-px bg-gradient-to-r from-transparent via-[#D8B26E]/80 to-transparent origin-center"
            />

            {/* Subtle Tagline Reveal */}
            <div className="mt-4 overflow-hidden">
              <motion.p
                initial={{ y: '100%', opacity: 0 }}
                animate={{ y: '0%', opacity: 1 }}
                transition={{ duration: 0.65, delay: 0.68, ease: LUXURY_EASE }}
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
