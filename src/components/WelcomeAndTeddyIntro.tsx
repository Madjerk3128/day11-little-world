import { motion } from 'motion/react';
import { Compass, Heart } from 'lucide-react';
import { SCENE2_WELCOME, SCENE3_TEDDY_INTRO } from '../data/islandData';

interface WelcomeBannerProps {
  onMeetTeddy: () => void;
}

export function WelcomeBanner({ onMeetTeddy }: WelcomeBannerProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -14 }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      className="pointer-events-none fixed inset-x-0 top-20 z-30 flex justify-center px-4 sm:top-24 sm:px-6"
    >
      <div className="frosted-twilight pointer-events-auto w-full max-w-lg rounded-2xl px-6 py-5 text-center">
        <h2 className="font-headline text-lg font-bold tracking-wide text-[#ffb1c7] sm:text-xl">
          {SCENE2_WELCOME.heading}
        </h2>
        <p className="mt-2 font-body text-sm leading-relaxed text-[#f2dfff]/95 sm:text-[15px]">
          {SCENE2_WELCOME.body}
        </p>
        <p className="mt-2 font-label text-xs text-[#ffddb0]">
          {SCENE2_WELCOME.hint}
        </p>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-[11px] font-label text-[#b8a3c9]">
          <span>Drag to rotate • Scroll/pinch to zoom • Tap glowing spots</span>
        </div>
        <motion.button
          type="button"
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.96 }}
          onClick={onMeetTeddy}
          className="mt-4 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#fd9cb9] to-[#f2be6f] px-5 py-2.5 font-label text-xs font-bold tracking-wider text-[#4e0d28] shadow-[0_0_22px_rgba(255,177,199,0.45)]"
        >
          <Compass className="h-4 w-4" />
          <span>MEET YOUR LITTLE TEDDY</span>
        </motion.button>
      </div>
    </motion.div>
  );
}

interface TeddyIntroBubbleProps {
  onStartExplore: () => void;
}

export function TeddyIntroBubble({ onStartExplore }: TeddyIntroBubbleProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24, scale: 0.94 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 16, scale: 0.95 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="pointer-events-none fixed inset-x-0 bottom-6 z-40 flex justify-center px-4 sm:inset-x-auto sm:bottom-10 sm:left-8 sm:justify-start"
    >
      <motion.div
        animate={{ y: [0, -4, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
        className="frosted-twilight pointer-events-auto w-full max-w-sm rounded-2xl p-5"
      >
        <div className="flex items-start gap-3.5">
          {/* Warm Brown Plush Badge (not flat replacement for 3D teddy, just UI speaker tag) */}
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#f2be6f]/45 bg-[#6b411b]/65 font-headline text-sm font-bold text-[#ffddb0] shadow-inner">
            T
          </div>
          <div className="space-y-1.5">
            {SCENE3_TEDDY_INTRO.lines.map((line, i) => (
              <motion.p
                key={i}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.15 + i * 0.25, duration: 0.5 }}
                className={`font-body text-sm leading-snug ${
                  i === 0 ? 'font-semibold text-[#ffb1c7]' : 'text-[#f2dfff]'
                }`}
              >
                {line}
              </motion.p>
            ))}

            <motion.button
              type="button"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.9 }}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              onClick={onStartExplore}
              className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#fd9cb9] px-5 py-2 font-label text-xs font-bold tracking-wider text-[#4e0d28] shadow-[0_0_20px_rgba(253,156,185,0.5)] transition-colors hover:bg-[#ffb1c7]"
            >
              <Heart className="h-3.5 w-3.5 fill-[#4e0d28]" />
              <span>{SCENE3_TEDDY_INTRO.cta}</span>
            </motion.button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
