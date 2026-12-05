import { motion } from 'motion/react';
import { Heart, RotateCcw, Sparkles, Compass } from 'lucide-react';
import { SCENE9_SURPRISE, SCENE10_FINALE } from '../data/islandData';

interface SurpriseOverlayProps {
  onKeepForever: () => void;
}

export function SurpriseOverlay({ onKeepForever }: SurpriseOverlayProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="pointer-events-none fixed inset-x-0 bottom-7 z-40 flex justify-center px-4 sm:bottom-10 sm:px-6"
    >
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ delay: 0.4, duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
        className="frosted-twilight pointer-events-auto w-full max-w-lg rounded-2xl border border-[#ff9ebb]/45 px-6 py-6 text-center sm:px-8 sm:py-7"
      >
        <div className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-[#fd9cb9]/20 px-3 py-1 font-label text-[11px] font-semibold text-[#ffb1c7]">
          <Heart className="h-3.5 w-3.5 fill-[#ffb1c7]" />
          <span>Teddy&apos;s Special Surprise</span>
        </div>

        <div className="space-y-2.5 font-body text-sm leading-relaxed text-[#f2dfff] sm:text-base">
          {SCENE9_SURPRISE.lines.map((line, i) => (
            <motion.p
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 + i * 0.35, duration: 0.6 }}
              className={i === 2 ? 'italic text-[#ffddb0]' : ''}
            >
              {line}
            </motion.p>
          ))}
        </div>

        <motion.button
          type="button"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.55 }}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.95 }}
          onClick={onKeepForever}
          className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#ffb1c7] to-[#f2be6f] px-6 py-3 font-label text-xs font-bold tracking-wider text-[#4e0d28] shadow-[0_0_28px_rgba(255,177,199,0.55)] sm:w-auto sm:text-sm"
        >
          <Heart className="h-4 w-4 fill-[#4e0d28]" />
          <span>{SCENE9_SURPRISE.cta}</span>
        </motion.button>
      </motion.div>
    </motion.div>
  );
}

interface FinaleOverlayProps {
  onExploreAgain: () => void;
  onReplayAll: () => void;
}

export function FinaleOverlay({
  onExploreAgain,
  onReplayAll,
}: FinaleOverlayProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="pointer-events-none fixed inset-0 z-40 flex items-end justify-center px-4 pb-6 pt-20 sm:items-center sm:pb-8 sm:px-6"
    >
      <motion.section
        initial={{ opacity: 0, y: 28, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
        className="parchment-card pointer-events-auto flex max-h-[75dvh] w-full max-w-lg flex-col rounded-2xl p-6 text-center sm:p-8"
      >
        {/* Keepsake Badge */}
        <div className="mx-auto mb-3 inline-flex items-center gap-1.5 rounded-full bg-[#fd9cb9] px-3.5 py-1 font-label text-[11px] font-bold tracking-wider text-[#4e0d28] shadow-sm">
          <Sparkles className="h-3.5 w-3.5" />
          <span>{SCENE10_FINALE.badge}</span>
        </div>

        <h1 className="font-headline text-xl font-bold tracking-wide text-[#4e0d28] sm:text-2xl">
          {SCENE10_FINALE.heading}
        </h1>

        <div className="parchment-divider my-3.5 h-px w-full shrink-0" />

        {/* Scrollable Final Emotional Message */}
        <div className="parchment-scroll space-y-3.5 overflow-y-auto px-1 py-1 text-left sm:text-center">
          {SCENE10_FINALE.paragraphs.map((para, idx) => (
            <motion.p
              key={idx}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ delay: idx * 0.07, duration: 0.55 }}
              className={`font-body text-[15px] leading-[1.8] text-[#3b241a] ${
                idx === 0 || idx === SCENE10_FINALE.paragraphs.length - 1
                  ? 'font-semibold text-[#621d37]'
                  : ''
              }`}
            >
              {para.split('\n').map((line, li, arr) => (
                <span key={li}>
                  {line}
                  {li < arr.length - 1 && <br />}
                </span>
              ))}
            </motion.p>
          ))}
        </div>

        <div className="mt-5 flex flex-col gap-2.5 pt-2 sm:flex-row sm:justify-center">
          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.95 }}
            onClick={onExploreAgain}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#4e0d28] px-5 py-2.5 font-label text-xs font-semibold tracking-wider text-[#fff7ff]"
          >
            <Compass className="h-3.5 w-3.5" />
            <span>VISIT ISLAND AGAIN</span>
          </motion.button>
          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.95 }}
            onClick={onReplayAll}
            className="inline-flex items-center justify-center gap-2 rounded-full border border-[#742c46]/35 px-5 py-2.5 font-label text-xs font-semibold tracking-wider text-[#621d37] hover:bg-[#ffa8c1]/25"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>REPLAY FROM START</span>
          </motion.button>
        </div>
      </motion.section>
    </motion.div>
  );
}
