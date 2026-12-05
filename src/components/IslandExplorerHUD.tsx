import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  Flower2,
  Home,
  Rainbow,
  Waves,
  Sunrise,
  Sparkles,
  Heart,
} from 'lucide-react';
import { ISLAND_LOCATIONS, type LocationId } from '../data/islandData';

interface IslandExplorerHUDProps {
  activeLocation: LocationId | null;
  discovered: LocationId[];
  onSelectLocation: (id: LocationId) => void;
  onCloseMessage: () => void;
  onOpenSurprise: () => void;
  onTalkToTeddy: () => void;
}

const LOCATION_ICONS: Record<LocationId, typeof Flower2> = {
  garden: Flower2,
  house: Home,
  bridge: Rainbow,
  lake: Waves,
  sunset: Sunrise,
};

export function IslandExplorerHUD({
  activeLocation,
  discovered,
  onSelectLocation,
  onCloseMessage,
  onOpenSurprise,
  onTalkToTeddy,
}: IslandExplorerHUDProps) {
  const activeData =
    ISLAND_LOCATIONS.find((loc) => loc.id === activeLocation) ?? null;
  const allDiscovered = discovered.length === ISLAND_LOCATIONS.length;

  return (
    <>
      {/* Glowing Clickable Location Pins Over the 3D Island (when no card is open) */}
      <AnimatePresence>
        {!activeData && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="pointer-events-none fixed inset-0 z-20 hidden md:block"
          >
            {ISLAND_LOCATIONS.map((loc, idx) => {
              const Icon = LOCATION_ICONS[loc.id];
              const isDone = discovered.includes(loc.id);
              return (
                <motion.button
                  key={loc.id}
                  type="button"
                  onClick={() => onSelectLocation(loc.id)}
                  style={{ top: loc.markerPos.top, left: loc.markerPos.left }}
                  animate={{ y: [0, -6, 0] }}
                  transition={{
                    duration: 3.4,
                    delay: idx * 0.35,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  whileHover={{ scale: 1.08 }}
                  whileTap={{ scale: 0.94 }}
                  className="pointer-events-auto group absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center focus:outline-none"
                >
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-full shadow-[0_0_24px_rgba(255,177,199,0.65)] transition-all ${
                      isDone
                        ? 'bg-gradient-to-br from-[#f2be6f] to-[#fd9cb9] text-[#4e0d28]'
                        : 'bg-gradient-to-br from-[#ffb1c7] via-[#fd9cb9] to-[#f2be6f] text-[#4e0d28]'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <span className="mt-1.5 flex items-center gap-1 whitespace-nowrap rounded-full border border-[#ff9ebb]/30 bg-[#20152b]/80 px-3 py-1 font-label text-xs font-medium text-[#f2dfff] backdrop-blur-md group-hover:bg-[#352547]">
                    <span>{loc.name}</span>
                    {isDone && (
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#f2be6f]" />
                    )}
                  </span>
                </motion.button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Cozy Teddy Companion Tip (bottom-left on desktop when no card is open) */}
      {!activeData && (
        <motion.div
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          className="pointer-events-none fixed bottom-22 left-5 z-30 hidden lg:block"
        >
          <button
            type="button"
            onClick={onTalkToTeddy}
            className="frosted-twilight pointer-events-auto flex items-center gap-2.5 rounded-full px-4 py-2 font-label text-xs text-[#f2dfff] transition-transform hover:scale-105"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#8c5b2b] text-[11px] font-bold text-[#ffddb0]">
              T
            </span>
            <span>
              {allDiscovered
                ? 'All 5 places found! Click for your surprise'
                : 'Tap any place or click Teddy to say hi'}
            </span>
          </button>
        </motion.div>
      )}

      {/* Unlocked Scene 9 Surprise Button (once all 5 places discovered) */}
      <AnimatePresence>
        {allDiscovered && !activeData && (
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12 }}
            className="pointer-events-none fixed inset-x-0 bottom-20 z-30 flex justify-center px-4 sm:bottom-22"
          >
            <motion.button
              type="button"
              onClick={onOpenSurprise}
              animate={{ scale: [1, 1.04, 1] }}
              transition={{ duration: 2.2, repeat: Infinity }}
              whileTap={{ scale: 0.95 }}
              className="pointer-events-auto flex items-center gap-2 rounded-full bg-gradient-to-r from-[#ffb1c7] via-[#fd9cb9] to-[#f2be6f] px-6 py-3 font-label text-xs font-bold tracking-wider text-[#4e0d28] shadow-[0_0_32px_rgba(255,177,199,0.7)] sm:text-sm"
            >
              <Sparkles className="h-4 w-4" />
              <span>UNLOCK TEDDY&apos;S SURPRISE</span>
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Warm Cream-Parchment Floating Message Card (Scenes 4-8) */}
      <AnimatePresence mode="wait">
        {activeData && (
          <motion.aside
            key={activeData.id}
            initial={{ opacity: 0, y: 24, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.95 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none fixed inset-0 z-40 flex items-end justify-center px-4 pb-22 pt-20 md:items-center md:justify-end md:pb-16 md:pr-10"
          >
            <div className="parchment-card pointer-events-auto flex max-h-[68dvh] w-full max-w-[390px] flex-col rounded-2xl p-6 sm:p-7 md:max-w-[420px]">
              <div className="mb-3 flex items-center justify-between">
                <span className="rounded-full bg-[#ffa8c1]/35 px-3 py-1 font-label text-[11px] font-semibold uppercase tracking-widest text-[#742c46]">
                  {activeData.name}
                </span>
                <Heart className="h-4 w-4 fill-[#ed8fac] text-[#ed8fac]" />
              </div>

              <h2 className="font-headline text-xl font-bold tracking-wide text-[#3b241a]">
                {activeData.title}
              </h2>

              <div className="parchment-divider my-3.5 h-px w-full shrink-0" />

              <div className="parchment-scroll space-y-3 overflow-y-auto pr-1">
                {activeData.paragraphs.map((para, idx) => (
                  <motion.p
                    key={idx}
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ delay: idx * 0.08, duration: 0.5 }}
                    className="font-body text-[15px] leading-[1.78] text-[#3b241a]"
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

              <div className="mt-5 flex justify-end pt-1">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={onCloseMessage}
                  className="flex items-center gap-2 rounded-full bg-[#4e0d28] px-5 py-2.5 font-label text-xs font-semibold tracking-wider text-[#fff7ff] shadow-sm transition-opacity hover:opacity-90"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>BACK TO MY ISLAND</span>
                </motion.button>
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Bottom Compact Discovery & Thumb-Reach Location Switcher Dock */}
      <nav
        aria-label="Island Locations"
        className="pointer-events-none fixed bottom-4 left-1/2 z-40 w-[calc(100%-1.5rem)] max-w-max -translate-x-1/2 sm:bottom-5"
      >
        <div className="frosted-twilight pointer-events-auto flex items-center gap-1.5 overflow-x-auto no-scrollbar rounded-full px-2.5 py-1.5">
          {ISLAND_LOCATIONS.map((loc) => {
            const isVisited = discovered.includes(loc.id);
            const isCurrent = activeLocation === loc.id;
            return (
              <button
                key={loc.id}
                type="button"
                onClick={() => onSelectLocation(loc.id)}
                className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 font-label text-xs font-medium transition-all ${
                  isCurrent
                    ? 'bg-[#ffb1c7] font-bold text-[#4e0d28] shadow-sm'
                    : isVisited
                      ? 'bg-[#2e1f3d]/85 text-[#f2dfff] hover:bg-[#352547]'
                      : 'text-[#b8a3c9] hover:bg-[#2e1f3d]/60 hover:text-[#f2dfff]'
                }`}
              >
                {isVisited ? (
                  <CheckCircle2
                    className={`h-3.5 w-3.5 ${
                      isCurrent ? 'text-[#4e0d28]' : 'text-[#f2be6f]'
                    }`}
                  />
                ) : (
                  <Circle className="h-3.5 w-3.5 opacity-55" />
                )}
                <span>{loc.name}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
