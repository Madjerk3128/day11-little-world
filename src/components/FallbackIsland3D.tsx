import { motion } from 'motion/react';
import stitchIslandImg from '../assets/stitch-island.png';
import { type ExperienceStage, type LocationId } from '../data/islandData';

interface FallbackIsland3DProps {
  stage: ExperienceStage;
  activeLocation: LocationId | null;
  onTeddyClick: () => void;
}

export function FallbackIsland3D({
  stage,
  activeLocation,
  onTeddyClick,
}: FallbackIsland3DProps) {
  const isDistant = stage === 'invitation';
  const isPinkGlow = stage === 'surprise' || stage === 'finale';

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#120b1a] select-none">
      {/* Exact Google Stitch Fantasy Island with Smooth Camera-Like Zoom */}
      <motion.img
        src={stitchIslandImg}
        alt="Day 11 – The Little World You Deserve"
        animate={{
          scale: isDistant ? 1.0 : activeLocation ? 1.18 : 1.06,
          y: isDistant ? 0 : activeLocation ? -12 : 0,
        }}
        transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
        className="h-full w-full object-cover object-center"
      />

      {/* Atmospheric Sunset / Pink Glow Vignette */}
      <div
        className="pointer-events-none absolute inset-0 transition-colors duration-1000"
        style={{
          background: isPinkGlow
            ? 'radial-gradient(circle at 50% 48%, rgba(255,158,187,0.28) 0%, rgba(18,11,26,0.52) 85%)'
            : 'linear-gradient(to bottom, rgba(18,11,26,0.38) 0%, transparent 40%, rgba(18,11,26,0.62) 100%)',
        }}
      />

      {/* Interactive 3D-Styled Plush Teddy Companion (Fallback when WebGL off) */}
      <motion.button
        type="button"
        onClick={onTeddyClick}
        aria-label="Interact with Little Teddy"
        animate={{
          y: [0, -6, 0],
          scale: stage === 'surprise' || stage === 'finale' ? 1.18 : 1,
        }}
        transition={{
          y: { duration: 3.2, repeat: Infinity, ease: 'easeInOut' },
          scale: { duration: 0.7 },
        }}
        className="absolute bottom-24 left-1/2 z-20 -translate-x-1/2 flex flex-col items-center focus:outline-none sm:bottom-28"
      >
        {isPinkGlow && (
          <motion.div
            animate={{ y: [-4, -14, -4], scale: [1, 1.2, 1] }}
            transition={{ duration: 2.2, repeat: Infinity }}
            className="mb-1 h-5 w-5 rotate-45 rounded-tl-full rounded-tr-full bg-[#ff7aa8] shadow-[0_0_20px_rgba(255,122,168,0.9)]"
          />
        )}
        <div className="relative flex items-center justify-center">
          <span className="absolute -left-1.5 -top-1.5 h-5 w-5 rounded-full bg-[#8f5b2c]" />
          <span className="absolute -right-1.5 -top-1.5 h-5 w-5 rounded-full bg-[#8f5b2c]" />
          <div className="relative flex h-14 w-15 flex-col items-center justify-center rounded-full bg-gradient-to-b from-[#b8824b] to-[#8f5b2c] shadow-lg">
            <div className="mb-1 flex gap-4">
              <span className="h-2 w-2 rounded-full bg-[#0d0907]" />
              <span className="h-2 w-2 rounded-full bg-[#0d0907]" />
            </div>
            <div className="flex h-5 w-7 items-center justify-center rounded-full bg-[#ebd8be]">
              <span className="h-2 w-3 rounded-full bg-[#4a2715]" />
            </div>
          </div>
        </div>
        <div className="relative -mt-1.5 h-14 w-13 rounded-full bg-gradient-to-b from-[#a8733e] to-[#7c4e24] shadow-xl">
          <span className="absolute -left-2.5 top-2 h-7 w-4 rotate-12 rounded-full bg-[#9c6936]" />
          <span className="absolute -right-2.5 top-2 h-7 w-4 -rotate-12 rounded-full bg-[#9c6936]" />
        </div>
      </motion.button>
    </div>
  );
}
