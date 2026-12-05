import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  RotateCcw,
  Volume2,
  VolumeX,
  Sparkles,
  Box,
  Home,
} from 'lucide-react';
import {
  ISLAND_LOCATIONS,
  type ExperienceStage,
  type LocationId,
} from './data/islandData';
import { StitchIsland3D } from './components/StitchIsland3D';
import {
  FloatingPetals,
  FlyingBirdsOverlay,
} from './components/AtmosphereOverlays';
import { InvitationScreen } from './components/InvitationScreen';
import {
  WelcomeBanner,
  TeddyIntroBubble,
} from './components/WelcomeAndTeddyIntro';
import { IslandExplorerHUD } from './components/IslandExplorerHUD';
import {
  SurpriseOverlay,
  FinaleOverlay,
} from './components/SurpriseAndFinale';
import { islandAudio } from './utils/islandAudio';

const PROGRESS_KEY = 'day11_neetra_discovered_v1';
const KEEPSAKE_KEY = 'day11_neetra_completed_v1';

export function App() {
  const [stage, setStage] = useState<ExperienceStage>('invitation');
  const [activeLocation, setActiveLocation] = useState<LocationId | null>(null);
  const [discovered, setDiscovered] = useState<LocationId[]>(() => {
    try {
      const raw = window.localStorage.getItem(PROGRESS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as LocationId[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore storage error
    }
    return [];
  });
  const [soundOn, setSoundOn] = useState(false);
  const [birdsFlying, setBirdsFlying] = useState(false);
  const [resetCameraNonce, setResetCameraNonce] = useState(0);
  const [forceFallback, setForceFallback] = useState(false);
  const [sceneMode, setSceneMode] = useState<'webgl' | 'fallback'>('webgl');

  useEffect(() => {
    try {
      window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(discovered));
    } catch {
      // Ignore storage error
    }
  }, [discovered]);

  const toggleSound = () => {
    setSoundOn((prev) => {
      const next = !prev;
      if (next) islandAudio.startMusic();
      else islandAudio.stopMusic();
      return next;
    });
  };

  // Scene 1 -> Scene 2 cinematic entry (music begins only after interaction!)
  const handleEnterWorld = () => {
    if (!soundOn) {
      setSoundOn(true);
      islandAudio.startMusic();
    }
    islandAudio.playChime(587.33);
    setBirdsFlying(true);
    setStage('welcome');
    window.setTimeout(() => setBirdsFlying(false), 2600);
  };

  const handleSelectLocation = (id: LocationId) => {
    if (soundOn) islandAudio.playChime(659.25);
    if (stage === 'invitation') {
      handleEnterWorld();
    }
    setStage('explore');
    setActiveLocation(id);
    setDiscovered((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const handleCloseMessage = () => {
    setActiveLocation(null);
    // Unlock Scene 9 automatically once all 5 places are discovered!
    if (discovered.length === ISLAND_LOCATIONS.length) {
      if (soundOn) islandAudio.playChime(783.99);
      setStage('surprise');
    }
  };

  const handleTeddyClick = () => {
    if (soundOn) islandAudio.playChime(739.99);
    if (stage === 'invitation') {
      handleEnterWorld();
      return;
    }
    if (stage === 'welcome') {
      setStage('teddy_intro');
      return;
    }
    if (stage === 'explore') {
      if (discovered.length === ISLAND_LOCATIONS.length) {
        setActiveLocation(null);
        setStage('surprise');
      } else {
        setActiveLocation(null);
        setStage('teddy_intro');
      }
    }
  };

  const handleKeepForever = () => {
    if (soundOn) islandAudio.playChime(880);
    try {
      window.localStorage.setItem(KEEPSAKE_KEY, 'true');
    } catch {
      // Ignore storage error
    }
    setStage('finale');
  };

  const handleResetReplay = () => {
    if (soundOn) islandAudio.playChime(523.25);
    setDiscovered([]);
    setActiveLocation(null);
    try {
      window.localStorage.removeItem(PROGRESS_KEY);
      window.localStorage.removeItem(KEEPSAKE_KEY);
    } catch {
      // Ignore storage error
    }
    setResetCameraNonce((n) => n + 1);
    setStage('invitation');
  };

  return (
    <div className="relative h-[100dvh] w-screen overflow-hidden bg-[#120b1a] text-[#f2dfff]">
      {/* Interactive 3D Stitch Fantasy Island & Multi-Shell Plush Teddy */}
      <div className="absolute inset-0 z-0">
        <StitchIsland3D
          stage={stage}
          activeLocation={activeLocation}
          resetCameraNonce={resetCameraNonce}
          forceFallback={forceFallback}
          onTeddyClick={handleTeddyClick}
          onModeChange={setSceneMode}
        />
      </div>

      {/* Atmosphere: Floating Blossom Petals & Flying Entry Birds */}
      <FloatingPetals count={stage === 'invitation' ? 18 : 12} />
      <FlyingBirdsOverlay active={birdsFlying} />

      {/* Top Stitch HUD Bar */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-50 px-4 py-3.5 sm:px-6 sm:py-4">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2">
          {/* Left: Day 11 Badge */}
          <div className="frosted-twilight pointer-events-auto flex items-center gap-2 rounded-full px-3.5 py-1.5 sm:px-4 sm:py-2">
            <span className="h-2 w-2 rounded-full bg-[#f2be6f] shadow-[0_0_8px_#f2be6f]" />
            <span className="font-headline text-sm font-bold tracking-tight text-[#ffb1c7] sm:text-lg">
              Day 11
            </span>
          </div>

          {/* Right: Discovery Counter + Home/Reset Camera + Lite Toggle + Sound */}
          <div className="pointer-events-auto flex items-center gap-2">
            <div className="frosted-twilight flex items-center gap-1.5 rounded-full px-3 py-1.5 font-label text-[11px] font-medium text-[#f2dfff] sm:px-4 sm:py-2 sm:text-xs">
              <Sparkles className="h-3.5 w-3.5 text-[#f2be6f]" />
              <span>
                {discovered.length}/{ISLAND_LOCATIONS.length} Places Discovered
              </span>
            </div>

            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={() => {
                setActiveLocation(null);
                setResetCameraNonce((n) => n + 1);
              }}
              title="Reset / Home Camera"
              aria-label="Reset camera"
              className="frosted-twilight flex h-9 w-9 items-center justify-center rounded-full text-[#b8a3c9] transition-colors hover:text-[#ffb1c7]"
            >
              <Home className="h-4 w-4" />
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={handleResetReplay}
              title="Reset Progress & Replay"
              aria-label="Replay experience"
              className="frosted-twilight flex h-9 w-9 items-center justify-center rounded-full text-[#b8a3c9] transition-colors hover:text-[#ffb1c7]"
            >
              <RotateCcw className="h-4 w-4" />
            </motion.button>

            <button
              type="button"
              onClick={() => setForceFallback((f) => !f)}
              title="Switch 3D Engine Mode"
              className="frosted-twilight hidden items-center gap-1.5 rounded-full px-3 py-2 font-label text-[11px] text-[#b8a3c9] transition-colors hover:text-[#ffb1c7] sm:flex"
            >
              <Box className="h-3.5 w-3.5 text-[#f2be6f]" />
              <span>{sceneMode === 'webgl' ? '3D World' : 'Lite Mode'}</span>
            </button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={toggleSound}
              aria-pressed={soundOn}
              aria-label="Toggle ambient music"
              className="frosted-twilight flex items-center gap-1.5 rounded-full px-3 py-2 font-label text-xs font-medium text-[#b8a3c9] transition-colors hover:text-[#ffb1c7]"
            >
              {soundOn ? (
                <Volume2 className="h-4 w-4 text-[#ffb1c7]" />
              ) : (
                <VolumeX className="h-4 w-4" />
              )}
              <span className="hidden sm:inline">
                {soundOn ? 'Sound On' : 'Sound Off'}
              </span>
            </motion.button>
          </div>
        </div>
      </header>

      {/* Scene Overlays */}
      <AnimatePresence mode="wait">
        {stage === 'invitation' && (
          <InvitationScreen key="inv" onEnterWorld={handleEnterWorld} />
        )}

        {stage === 'welcome' && (
          <WelcomeBanner
            key="wel"
            onMeetTeddy={() => {
              if (soundOn) islandAudio.playChime(739.99);
              setStage('teddy_intro');
            }}
          />
        )}

        {stage === 'teddy_intro' && (
          <TeddyIntroBubble
            key="intro"
            onStartExplore={() => {
              if (soundOn) islandAudio.playChime(659.25);
              setStage('explore');
            }}
          />
        )}

        {stage === 'explore' && (
          <IslandExplorerHUD
            key="exp"
            activeLocation={activeLocation}
            discovered={discovered}
            onSelectLocation={handleSelectLocation}
            onCloseMessage={handleCloseMessage}
            onOpenSurprise={() => setStage('surprise')}
            onTalkToTeddy={handleTeddyClick}
          />
        )}

        {stage === 'surprise' && (
          <SurpriseOverlay key="surp" onKeepForever={handleKeepForever} />
        )}

        {stage === 'finale' && (
          <FinaleOverlay
            key="fin"
            onExploreAgain={() => {
              setActiveLocation(null);
              setStage('explore');
            }}
            onReplayAll={handleResetReplay}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
