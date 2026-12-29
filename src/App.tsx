import { useCallback, useEffect, useRef, useState } from 'react';
import { GameHUD } from './components/GameHUD';
import { Overlays } from './components/Overlays';
import { TouchControls } from './components/TouchControls';
import { GameEngine } from './game/GameEngine';
import { LEVELS } from './game/levels';
import { loadProgress, recordLevelCompletion, saveProgress } from './game/storage';
import { HudSnapshot, LevelId, ProgressData } from './game/types';

function detectTouchCapability(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(pointer: coarse)').matches ||
    'ontouchstart' in window ||
    navigator.maxTouchPoints > 0
  );
}

const INITIAL_HUD: HudSnapshot = {
  phase: 'title',
  levelId: 1,
  levelName: LEVELS[1].name,
  levelSubtitle: LEVELS[1].subtitle,
  gearsCollected: 0,
  gearsTotal: LEVELS[1].collectibles.length,
  score: 0,
  health: 3,
  maxHealth: 3,
  elapsedSeconds: 0,
  checkpointReached: false,
  bannerText: null,
  enemiesDefeated: 0,
};

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<GameEngine | null>(null);

  const [progress, setProgress] = useState<ProgressData>(() => loadProgress());
  const progressRef = useRef<ProgressData>(progress);
  progressRef.current = progress;

  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [isTouchDevice, setIsTouchDevice] = useState<boolean>(() => detectTouchCapability());
  const [webglLost, setWebglLost] = useState(false);

  // Detect dynamic pointer transitions (e.g. iPad connecting/disconnecting keyboard or resizing)
  useEffect(() => {
    const mq = window.matchMedia('(pointer: coarse)');
    const update = () => setIsTouchDevice(detectTouchCapability());
    mq.addEventListener?.('change', update);
    return () => mq.removeEventListener?.('change', update);
  }, []);

  // Mount Three.js GameEngine once in an isolated ref container
  useEffect(() => {
    const mount = canvasMountRef.current;
    if (!mount) return;

    const engine = new GameEngine(
      mount,
      {
        onHudUpdate: (snapshot) => {
          setHud(snapshot);
        },
        onLevelCompleted: ({ levelId, score, timeSeconds, gearsCollected, gearsTotal }) => {
          const updated = recordLevelCompletion(
            progressRef.current,
            levelId,
            score,
            timeSeconds,
            gearsCollected,
            gearsTotal,
          );
          setProgress(updated);
        },
        onContextLost: () => setWebglLost(true),
        onContextRestored: () => setWebglLost(false),
      },
      progressRef.current.muted,
    );

    engineRef.current = engine;
    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  const showTouchPad =
    progress.touchControlsMode === 'show' ||
    (progress.touchControlsMode === 'auto' && isTouchDevice);

  const handleStartLevel = useCallback((levelId: LevelId) => {
    engineRef.current?.startLevel(levelId);
  }, []);

  const handleResume = useCallback(() => {
    engineRef.current?.togglePause();
  }, []);

  const handleRestart = useCallback(() => {
    engineRef.current?.restartCurrentLevel();
  }, []);

  const handleReturnTitle = useCallback(() => {
    engineRef.current?.returnToTitle();
  }, []);

  const handleToggleMute = useCallback(() => {
    setProgress((prev) => {
      const next: ProgressData = { ...prev, muted: !prev.muted };
      saveProgress(next);
      engineRef.current?.setMuted(next.muted);
      return next;
    });
  }, []);

  const handleToggleTouchControls = useCallback(() => {
    setProgress((prev) => {
      const currentlyVisible =
        prev.touchControlsMode === 'show' ||
        (prev.touchControlsMode === 'auto' && isTouchDevice);
      const next: ProgressData = {
        ...prev,
        touchControlsMode: currentlyVisible ? 'hide' : 'show',
      };
      saveProgress(next);
      return next;
    });
  }, [isTouchDevice]);

  const handleTouchMove = useCallback((x: number, z: number) => {
    engineRef.current?.setTouchJoystick(x, z);
  }, []);

  const handleTouchJump = useCallback(() => {
    engineRef.current?.triggerTouchJump();
  }, []);

  const handleTouchWrench = useCallback(() => {
    engineRef.current?.triggerTouchWrench();
  }, []);

  return (
    <main className="relative h-dvh w-screen overflow-hidden bg-[#1c1815]">
      {/* Dedicated isolated WebGL mount node */}
      <div
        ref={canvasMountRef}
        className="touch-surface absolute inset-0 h-full w-full"
        aria-label="Cogsworth Workshop 3D Game Viewport"
      />

      {/* WebGL Context Lost Recovery Fallback */}
      {webglLost && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#1c1815]/95 p-6 text-center">
          <div className="max-w-sm rounded-2xl border border-[#d4a24c]/45 bg-[#251f1b] p-6">
            <h2 className="font-display text-xl font-bold text-[#faf6ee]">
              Graphics Context Paused
            </h2>
            <p className="mt-2 text-sm text-[#cfc3ae]">
              The 3D graphics engine was briefly interrupted by the browser. Reload the page if it does not resume automatically.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-4 min-h-[44px] rounded-xl bg-[#e0a238] px-5 py-2 text-sm font-bold text-[#1c1815]"
            >
              Reload Workshop
            </button>
          </div>
        </div>
      )}

      {/* Active Gameplay HUD */}
      {hud.phase === 'playing' && (
        <GameHUD
          hud={hud}
          muted={progress.muted}
          touchVisible={showTouchPad}
          onToggleMute={handleToggleMute}
          onToggleTouchControls={handleToggleTouchControls}
          onRestart={handleRestart}
          onPause={handleResume}
        />
      )}

      {/* Multi-Touch Controls for iPhone & iPad */}
      {hud.phase === 'playing' && showTouchPad && (
        <TouchControls
          onMove={handleTouchMove}
          onJump={handleTouchJump}
          onWrench={handleTouchWrench}
        />
      )}

      {/* Title, Pause, Game Over, and Victory Modals */}
      <Overlays
        hud={hud}
        progress={progress}
        isTouchDevice={isTouchDevice}
        onStartLevel={handleStartLevel}
        onResume={handleResume}
        onRestart={handleRestart}
        onReturnTitle={handleReturnTitle}
        onToggleMute={handleToggleMute}
      />
    </main>
  );
}
