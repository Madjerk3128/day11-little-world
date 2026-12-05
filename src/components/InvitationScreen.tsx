import { motion } from 'motion/react';
import { Sparkles } from 'lucide-react';
import { SCENE1_INVITATION } from '../data/islandData';

interface InvitationScreenProps {
  onEnterWorld: () => void;
}

export function InvitationScreen({ onEnterWorld }: InvitationScreenProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.04, transition: { duration: 0.7 } }}
      className="pointer-events-none fixed inset-x-0 bottom-7 z-30 flex justify-center px-5 sm:bottom-10 sm:px-6"
    >
      <motion.section
        initial={{ opacity: 0, y: 28, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
        className="frosted-twilight pointer-events-auto w-full max-w-xl rounded-2xl px-6 py-7 text-center sm:px-10 sm:py-9"
      >
        <motion.div
          animate={{ y: [0, -4, 0] }}
          transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
        >
          <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-[#ff9ebb]/30 bg-[#271a34]/75 px-3.5 py-1 font-label text-[11px] font-medium tracking-wider text-[#ffddb0]">
            <Sparkles className="h-3.5 w-3.5 text-[#f2be6f]" />
            <span>A Little Surprise For You</span>
          </div>

          <h1 className="font-headline text-3xl font-semibold tracking-tight text-[#ffb1c7] sm:text-4xl">
            {SCENE1_INVITATION.heading}
          </h1>

          <div className="mt-3.5 space-y-1.5 font-body text-base leading-relaxed text-[#f2dfff]/95 sm:text-lg">
            <p>{SCENE1_INVITATION.line1}</p>
            <p className="italic text-[#b8a3c9]">{SCENE1_INVITATION.line2}</p>
          </div>

          <motion.button
            type="button"
            onClick={onEnterWorld}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            className="mt-7 inline-flex w-full items-center justify-center rounded-full bg-gradient-to-r from-[#ffb1c7] to-[#f2be6f] px-7 py-3.5 font-label text-xs font-bold tracking-widest text-[#4e0d28] shadow-[0_0_28px_rgba(255,177,199,0.48)] transition-all hover:shadow-[0_0_40px_rgba(255,177,199,0.75)] sm:w-auto sm:text-sm"
          >
            {SCENE1_INVITATION.cta}
          </motion.button>
        </motion.div>
      </motion.section>
    </motion.div>
  );
}
