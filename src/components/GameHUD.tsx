import React from 'react';
import { Gamepad2, Heart, Pause, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { HudSnapshot } from '../game/types';

interface GameHUDProps {
  hud: HudSnapshot;
  muted: boolean;
  touchVisible: boolean;
  onToggleMute: () => void;
  onToggleTouchControls: () => void;
  onRestart: () => void;
  onPause: () => void;
}

export function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const GameHUD: React.FC<GameHUDProps> = ({
  hud,
  muted,
  touchVisible,
  onToggleMute,
  onToggleTouchControls,
  onRestart,
  onPause,
}) => {
  return (
    <>
      {/* Compact Single-Row Top HUD (<12% mobile height, solid rgba backing for WebGL speed) */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-20 px-3 pt-2.5 sm:px-5 sm:pt-3.5 safe-top safe-left safe-right">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 rounded-xl border border-[#d4a24c]/35 bg-[#1c1815]/88 px-3 py-2 text-[#faf6ee] shadow-md sm:px-4">
          {/* Zone 1: Level & Integrity Hearts */}
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex items-center gap-1" aria-label={`Health ${hud.health} of ${hud.maxHealth}`}>
              {Array.from({ length: hud.maxHealth }).map((_, i) => (
                <Heart
                  key={i}
                  className={`h-4 w-4 sm:h-[18px] sm:w-[18px] ${
                    i < hud.health
                      ? 'fill-[#e04838] text-[#e04838]'
                      : 'fill-transparent text-[#faf6ee]/30'
                  }`}
                />
              ))}
            </div>
            <span className="hidden truncate text-sm font-semibold text-[#f3e7d1] md:inline">
              Level {hud.levelId} · {hud.levelName}
            </span>
          </div>

          {/* Zone 2: Clean Unboxed Tabular Metrics */}
          <div className="font-mono-tabular flex items-center gap-2.5 text-xs font-semibold text-[#faf6ee] sm:gap-4 sm:text-sm">
            <span className="whitespace-nowrap text-[#f4cc6a]">
              Gears {hud.gearsCollected}/{hud.gearsTotal}
            </span>
            <span aria-hidden="true" className="text-[#faf6ee]/35">
              ·
            </span>
            <span className="whitespace-nowrap">
              {hud.score.toLocaleString()} pts
            </span>
            <span aria-hidden="true" className="hidden text-[#faf6ee]/35 sm:inline">
              ·
            </span>
            <span className="hidden whitespace-nowrap text-[#d6cbb8] sm:inline">
              {formatTime(hud.elapsedSeconds)}
            </span>
          </div>

          {/* Zone 3: Functional 44px Touch-Friendly Action Icons */}
          <div className="pointer-events-auto flex items-center gap-1 sm:gap-1.5">
            <button
              type="button"
              onClick={onToggleTouchControls}
              title={touchVisible ? 'Hide touch controls' : 'Show touch controls'}
              aria-label={touchVisible ? 'Hide touch controls' : 'Show touch controls'}
              className={`flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-lg border transition-colors ${
                touchVisible
                  ? 'border-[#d4a24c]/60 bg-[#d4a24c]/20 text-[#f4cc6a]'
                  : 'border-transparent text-[#d6cbb8] hover:bg-white/10 hover:text-white'
              }`}
            >
              <Gamepad2 className="h-[18px] w-[18px]" />
            </button>

            <button
              type="button"
              onClick={onToggleMute}
              title={muted ? 'Unmute audio' : 'Mute audio'}
              aria-label={muted ? 'Unmute audio' : 'Mute audio'}
              className="flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-lg text-[#d6cbb8] transition-colors hover:bg-white/10 hover:text-white"
            >
              {muted ? <VolumeX className="h-[18px] w-[18px]" /> : <Volume2 className="h-[18px] w-[18px]" />}
            </button>

            <button
              type="button"
              onClick={onRestart}
              title="Restart level (R)"
              aria-label="Restart level"
              className="flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-lg text-[#d6cbb8] transition-colors hover:bg-white/10 hover:text-white"
            >
              <RotateCcw className="h-[18px] w-[18px]" />
            </button>

            <button
              type="button"
              onClick={onPause}
              title="Pause (P / Esc)"
              aria-label="Pause game"
              className="flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-lg border border-[#d4a24c]/40 bg-[#d4a24c]/15 text-[#faf6ee] transition-colors hover:bg-[#d4a24c]/30"
            >
              <Pause className="h-[18px] w-[18px]" />
            </button>
          </div>
        </div>

        {/* Ephemeral Level / Checkpoint Banner */}
        {hud.bannerText && (
          <div className="mt-2.5 flex justify-center">
            <div className="rounded-lg border border-[#d4a24c]/45 bg-[#1c1815]/88 px-4 py-1.5 text-center text-xs font-semibold tracking-wide text-[#f4cc6a] shadow-md sm:text-sm">
              {hud.bannerText}
            </div>
          </div>
        )}
      </header>

      {/* Subtle Desktop-Only Keyboard Helper Bar (Zero obstruction, hidden when touch pad is active) */}
      {!touchVisible && (
        <div className="pointer-events-none fixed inset-x-0 bottom-3 z-10 hidden justify-center md:flex">
          <div className="flex items-center gap-3 rounded-lg border border-[#d4a24c]/30 bg-[#1c1815]/82 px-4 py-1.5 text-xs text-[#dfd5c3]">
            <span>WASD / Arrows — Move</span>
            <span aria-hidden="true" className="text-[#d4a24c]/50">·</span>
            <span>Space — Jump / Double Jump</span>
            <span aria-hidden="true" className="text-[#d4a24c]/50">·</span>
            <span>E / Shift — Swing Wrench</span>
            <span aria-hidden="true" className="text-[#d4a24c]/50">·</span>
            <span>P — Pause</span>
          </div>
        </div>
      )}
    </>
  );
};
