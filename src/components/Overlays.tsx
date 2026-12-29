import React, { useState } from 'react';
import { Check, ChevronRight, Play, RotateCcw, Trophy, Volume2, VolumeX, Wrench } from 'lucide-react';
import { LEVEL_LIST, LEVELS } from '../game/levels';
import { HudSnapshot, LevelId, ProgressData, ScenarioTheme, TOTAL_LEVELS } from '../game/types';
import { formatTime } from './GameHUD';

interface OverlaysProps {
  hud: HudSnapshot;
  progress: ProgressData;
  isTouchDevice: boolean;
  onStartLevel: (levelId: LevelId) => void;
  onResume: () => void;
  onRestart: () => void;
  onReturnTitle: () => void;
  onToggleMute: () => void;
}

type StageFilter = 'all' | 'featured' | 'workshop' | 'bonus';

const ROBOT_ARTWORK_URL = '/assets/aistudio/superm_robot_a9c7d9d5.jpg';

const THEME_SWATCH: Record<ScenarioTheme, string> = {
  workshop: '#d9a441',
  beach: '#38bdf8',
  toyshop: '#ef4444',
  spaceship: '#60a5fa',
  jungle: '#22c55e',
  snow: '#bae6fd',
  kungfu: '#dc2626',
  tokyo: '#ec4899',
  paris: '#f59e0b',
  racing: '#f97316',
  arcade: '#a855f7',
  atlantis: '#06b6d4',
  desert: '#eab308',
  castle: '#94a3b8',
  canyon: '#ea580c',
  venice: '#2dd4bf',
  candy: '#f472b6',
  sky: '#f8fafc',
};

export const Overlays: React.FC<OverlaysProps> = ({
  hud,
  progress,
  isTouchDevice,
  onStartLevel,
  onResume,
  onRestart,
  onReturnTitle,
  onToggleMute,
}) => {
  const [imgError, setImgError] = useState(false);
  const [filter, setFilter] = useState<StageFilter>('all');

  if (hud.phase === 'playing') return null;

  // ========================
  // TITLE & 20-SCENARIO LEVEL HUB
  // ========================
  if (hud.phase === 'title') {
    const nextUnfinished =
      LEVEL_LIST.find((lvl) => !progress.completedLevels.includes(lvl.id))?.id ?? 1;

    const filteredLevels = LEVEL_LIST.filter((lvl) => {
      if (filter === 'workshop') return lvl.id <= 3;
      if (filter === 'featured') return lvl.id >= 4 && lvl.id <= 13;
      if (filter === 'bonus') return lvl.id >= 14;
      return true;
    });

    const filterTabs: { id: StageFilter; label: string }[] = [
      { id: 'all', label: 'All 20' },
      { id: 'featured', label: 'World Tour' },
      { id: 'workshop', label: 'Workshop' },
      { id: 'bonus', label: 'Bonus' },
    ];

    return (
      <div className="fixed inset-0 z-30 flex items-end justify-center p-3 sm:items-center sm:justify-end sm:p-6 md:p-8 safe-top safe-bottom safe-left safe-right pointer-events-none">
        <div className="pointer-events-auto flex max-h-[88dvh] w-full max-w-lg flex-col rounded-2xl border border-[#d4a24c]/45 bg-[#1c1815]/93 p-4 text-[#faf6ee] shadow-2xl sm:p-6">
          {/* Header with attached reference robot portrait */}
          <div className="flex shrink-0 items-start gap-3.5 sm:gap-4">
            <div className="h-20 w-16 shrink-0 overflow-hidden rounded-xl border border-[#d4a24c]/55 bg-[#2d2621] sm:h-24 sm:w-20">
              {!imgError ? (
                <img
                  src={ROBOT_ARTWORK_URL}
                  alt="Cogsworth the steampunk clockwork robot"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="h-full w-full object-cover object-top"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#c93528] to-[#2c5c9e] text-[#faf6ee]">
                  <Wrench className="h-7 w-7" />
                </div>
              )}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-medium text-[#e6b355]">
                  3D Platformer · 20 Worlds
                </p>
                <button
                  type="button"
                  onClick={onToggleMute}
                  aria-label={progress.muted ? 'Unmute audio' : 'Mute audio'}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#d4a24c]/30 text-[#d6cbb8] transition-colors hover:bg-white/10 hover:text-white"
                >
                  {progress.muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                </button>
              </div>
              <h1 className="font-display mt-0.5 text-2xl font-extrabold leading-tight tracking-tight text-[#faf6ee] sm:text-3xl [text-wrap:balance]">
                Cogsworth Workshop
              </h1>
              <p className="mt-1 text-xs leading-relaxed text-[#d6cbb8]">
                Adventure across 20 unique 3D scenarios — from steampunk workshops to beaches, London toy shops, Tokyo, Paris, space, and retro arcades.
              </p>
            </div>
          </div>

          {/* Primary Play CTA */}
          <button
            type="button"
            onClick={() => onStartLevel(nextUnfinished)}
            className="mt-4 flex min-h-[46px] shrink-0 w-full items-center justify-center gap-2 rounded-xl bg-[#e0a238] px-5 py-2.5 text-sm font-bold text-[#1c1815] shadow-md transition-colors hover:bg-[#ebb149] active:scale-[0.99] whitespace-nowrap"
          >
            <Play className="h-4 w-4 fill-current" />
            <span>
              {progress.completedLevels.length > 0
                ? `Continue · Level ${nextUnfinished}: ${LEVELS[nextUnfinished].name}`
                : 'Start Adventure · Level 1'}
            </span>
          </button>

          {/* Filter Tabs + Progress Summary */}
          <div className="mt-4 shrink-0 border-t border-[#d4a24c]/20 pt-3.5">
            <div className="mb-2.5 flex items-center justify-between gap-2 text-xs text-[#cfc3ae]">
              <span className="font-semibold text-[#f3e7d1]">Choose a Scenario</span>
              <span className="font-mono-tabular">
                {progress.completedLevels.length}/{TOTAL_LEVELS} Cleared
              </span>
            </div>

            <div className="grid grid-cols-4 gap-1 rounded-lg bg-[#14110f] p-1">
              {filterTabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`min-h-[36px] rounded-md px-2 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                    filter === tab.id
                      ? 'bg-[#d4a24c] text-[#1c1815]'
                      : 'text-[#cfc3ae] hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Scrollable 20-Scenario List */}
          <div className="mt-2.5 min-h-0 flex-1 space-y-1.5 overflow-y-auto pr-1">
            {filteredLevels.map((lvl) => {
              const record = progress.records[lvl.id];
              const completed = progress.completedLevels.includes(lvl.id);
              const swatch = THEME_SWATCH[lvl.theme];
              return (
                <button
                  key={lvl.id}
                  type="button"
                  onClick={() => onStartLevel(lvl.id)}
                  className="group flex min-h-[52px] w-full items-center justify-between gap-3 rounded-xl border border-[#d4a24c]/22 bg-[#27211d] px-3 py-2 text-left transition-colors hover:border-[#d4a24c]/65 hover:bg-[#312923]"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <span
                      style={{ backgroundColor: swatch }}
                      aria-hidden="true"
                      className="h-7 w-1.5 shrink-0 rounded-sm"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono-tabular text-xs font-bold text-[#e6b355]">
                          {String(lvl.id).padStart(2, '0')}
                        </span>
                        <span className="truncate text-sm font-semibold text-[#faf6ee]">
                          {lvl.name}
                        </span>
                        {completed && (
                          <Check className="h-3.5 w-3.5 shrink-0 text-[#4ade80]" strokeWidth={3} />
                        )}
                      </div>
                      <div className="font-mono-tabular mt-0.5 flex items-center gap-1.5 text-[11px] text-[#bdb19e]">
                        <span className="truncate">{lvl.subtitle}</span>
                        <span aria-hidden="true">·</span>
                        {record ? (
                          <span className="shrink-0">
                            {record.bestGears}/{record.totalGears} gears · {formatTime(record.bestTime)}
                          </span>
                        ) : (
                          <span className="shrink-0">{lvl.collectibles.length} gears</span>
                        )}
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 shrink-0 text-[#d4a24c] transition-transform group-hover:translate-x-0.5" />
                </button>
              );
            })}
          </div>

          {/* Concise Control Summary tailored to device */}
          <div className="mt-3 shrink-0 border-t border-[#d4a24c]/20 pt-2.5 text-[11px] leading-relaxed text-[#bdb19e]">
            {isTouchDevice ? (
              <span>
                Touch: Left thumbstick to run · Jump (tap twice for double-jump) · Wrench to bash bots.
              </span>
            ) : (
              <span>
                PC: WASD / Arrows to run · Space to Jump & Double-Jump · E or Shift to swing Brass Wrench.
              </span>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ========================
  // PAUSE MODAL
  // ========================
  if (hud.phase === 'paused') {
    return (
      <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/55 p-4 safe-top safe-bottom">
        <div className="w-full max-w-sm rounded-2xl border border-[#d4a24c]/45 bg-[#1c1815]/95 p-6 text-[#faf6ee] shadow-2xl">
          <p className="text-xs font-medium text-[#e6b355]">
            Level {hud.levelId} of {TOTAL_LEVELS} · {hud.levelName}
          </p>
          <h2 className="font-display mt-1 text-2xl font-bold">Game Paused</h2>

          <div className="mt-5 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={onResume}
              className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#e0a238] px-4 py-2.5 text-sm font-bold text-[#1c1815] transition-colors hover:bg-[#ebb149]"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>Resume</span>
            </button>
            <button
              type="button"
              onClick={onRestart}
              className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-[#d4a24c]/35 bg-[#29221d] px-4 py-2.5 text-sm font-semibold text-[#faf6ee] transition-colors hover:bg-[#352c25]"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Restart Level</span>
            </button>
            <button
              type="button"
              onClick={onReturnTitle}
              className="flex min-h-[46px] w-full items-center justify-center rounded-xl border border-white/10 px-4 py-2.5 text-sm font-medium text-[#cfc3ae] transition-colors hover:bg-white/10 hover:text-white"
            >
              All 20 Scenarios
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ========================
  // GAME OVER MODAL
  // ========================
  if (hud.phase === 'gameOver') {
    return (
      <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/60 p-4 safe-top safe-bottom">
        <div className="w-full max-w-sm rounded-2xl border border-[#e05b4c]/45 bg-[#1c1815]/95 p-6 text-[#faf6ee] shadow-2xl">
          <p className="text-xs font-medium text-[#f08b7e]">Steam Pressure Depleted</p>
          <h2 className="font-display mt-1 text-2xl font-bold">Out of Steam</h2>
          <p className="mt-2 text-sm text-[#cfc3ae]">
            Cogsworth took too many knocks in {hud.levelName}. Jump back in and give the wrench another swing.
          </p>

          <div className="mt-5 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={onRestart}
              className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#e0a238] px-4 py-2.5 text-sm font-bold text-[#1c1815] transition-colors hover:bg-[#ebb149]"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Try Again</span>
            </button>
            <button
              type="button"
              onClick={onReturnTitle}
              className="flex min-h-[46px] w-full items-center justify-center rounded-xl border border-white/15 px-4 py-2.5 text-sm font-medium text-[#cfc3ae] transition-colors hover:bg-white/10 hover:text-white"
            >
              All 20 Scenarios
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ========================
  // LEVEL COMPLETE & 20-LEVEL GRAND VICTORY MODAL
  // ========================
  const isFinal = hud.phase === 'gameComplete';
  const nextLevelId = hud.levelId < TOTAL_LEVELS ? hud.levelId + 1 : 1;
  const nextLevelName = LEVELS[nextLevelId]?.name ?? `Level ${nextLevelId}`;

  return (
    <div className="fixed inset-0 z-30 flex items-end justify-center p-4 sm:items-center sm:justify-end sm:p-8 safe-top safe-bottom pointer-events-none">
      <div className="pointer-events-auto w-full max-w-sm rounded-2xl border border-[#d4a24c]/55 bg-[#1c1815]/94 p-6 text-[#faf6ee] shadow-2xl">
        <div className="flex items-center gap-2 text-[#f4cc6a]">
          <Trophy className="h-5 w-5" />
          <span className="text-xs font-semibold">
            {isFinal
              ? `All ${TOTAL_LEVELS} Worlds Cleared`
              : `Level ${hud.levelId} of ${TOTAL_LEVELS} Cleared`}
          </span>
        </div>

        <h2 className="font-display mt-1.5 text-2xl font-extrabold [text-wrap:balance]">
          {isFinal ? 'World Tour Champion' : hud.levelName}
        </h2>

        <div className="mt-4 grid grid-cols-3 gap-3 border-y border-[#d4a24c]/25 py-3.5 text-center">
          <div>
            <div className="text-[11px] text-[#bdb19e]">Score</div>
            <div className="font-mono-tabular mt-0.5 text-base font-bold text-[#f4cc6a]">
              {hud.score.toLocaleString()}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-[#bdb19e]">Gears</div>
            <div className="font-mono-tabular mt-0.5 text-base font-bold text-[#faf6ee]">
              {hud.gearsCollected}/{hud.gearsTotal}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-[#bdb19e]">Time</div>
            <div className="font-mono-tabular mt-0.5 text-base font-bold text-[#faf6ee]">
              {formatTime(hud.elapsedSeconds)}
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-2.5">
          {!isFinal ? (
            <button
              type="button"
              onClick={() => onStartLevel(nextLevelId)}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#e0a238] px-4 py-2.5 text-sm font-bold text-[#1c1815] transition-colors hover:bg-[#ebb149]"
            >
              <span className="truncate">
                Next · {String(nextLevelId).padStart(2, '0')} {nextLevelName}
              </span>
              <ChevronRight className="h-4 w-4 shrink-0" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onStartLevel(1)}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#e0a238] px-4 py-2.5 text-sm font-bold text-[#1c1815] transition-colors hover:bg-[#ebb149]"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>Play Again from Level 1</span>
            </button>
          )}

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onRestart}
              className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#d4a24c]/35 bg-[#29221d] px-3 py-2 text-xs font-semibold text-[#faf6ee] transition-colors hover:bg-[#362c25]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Replay</span>
            </button>
            <button
              type="button"
              onClick={onReturnTitle}
              className="flex min-h-[44px] items-center justify-center rounded-xl border border-white/15 px-3 py-2 text-xs font-semibold text-[#cfc3ae] transition-colors hover:bg-white/10 hover:text-white"
            >
              All 20 Scenarios
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
