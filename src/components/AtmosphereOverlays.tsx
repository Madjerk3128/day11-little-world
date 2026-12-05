import { useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';

export function FloatingPetals({ count = 16 }: { count?: number }) {
  const petals = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        id: i,
        left: `${(i * 31 + 7) % 95}%`,
        size: 7 + (i % 5) * 2.2,
        duration: 10 + (i % 6) * 2.2,
        delay: -(i % 7) * 1.8,
        driftX: (i % 2 === 0 ? 1 : -1) * (35 + (i % 4) * 18),
        color:
          i % 3 === 0
            ? 'rgba(255, 177, 199, 0.55)'
            : i % 3 === 1
              ? 'rgba(255, 221, 176, 0.5)'
              : 'rgba(247, 151, 180, 0.48)',
      })),
    [count]
  );

  return (
    <div
      className="pointer-events-none fixed inset-0 z-10 overflow-hidden"
      aria-hidden="true"
    >
      {petals.map((p) => (
        <motion.span
          key={p.id}
          className="absolute -top-6"
          style={{
            left: p.left,
            width: p.size,
            height: p.size * 0.72,
            backgroundColor: p.color,
            borderRadius: '70% 30% 65% 35% / 60% 40% 60% 40%',
          }}
          animate={{
            y: ['0vh', '108vh'],
            x: [0, p.driftX, p.driftX * 0.5],
            rotate: [0, 220, 380],
            opacity: [0, 0.8, 0.7, 0],
          }}
          transition={{
            duration: p.duration,
            delay: p.delay,
            repeat: Infinity,
            ease: 'linear',
          }}
        />
      ))}
    </div>
  );
}

export function FlyingBirdsOverlay({ active }: { active: boolean }) {
  const birds = [
    { id: 1, top: '26%', delay: 0, dur: 2.1, scale: 1 },
    { id: 2, top: '31%', delay: 0.16, dur: 2.3, scale: 0.82 },
    { id: 3, top: '22%', delay: 0.28, dur: 2.0, scale: 0.9 },
    { id: 4, top: '35%', delay: 0.42, dur: 2.4, scale: 0.74 },
  ];

  return (
    <AnimatePresence>
      {active && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="pointer-events-none fixed inset-0 z-40 overflow-hidden"
          aria-hidden="true"
        >
          {birds.map((b) => (
            <motion.svg
              key={b.id}
              viewBox="0 0 48 24"
              className="absolute left-0 h-6 w-12 text-[#fff7ff]/90 drop-shadow-[0_2px_8px_rgba(255,177,199,0.5)]"
              style={{ top: b.top, scale: b.scale }}
              initial={{ x: '-12vw', y: 20, opacity: 0 }}
              animate={{
                x: '112vw',
                y: [-10, -42, -18, -56],
                opacity: [0, 1, 1, 0],
              }}
              transition={{
                duration: b.dur,
                delay: b.delay,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              <path
                d="M2 16 Q 14 4 24 14 Q 34 4 46 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
            </motion.svg>
          ))}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
