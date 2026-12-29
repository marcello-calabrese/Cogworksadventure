import React, { useRef, useState } from 'react';
import { ArrowUp, Wrench } from 'lucide-react';

interface TouchControlsProps {
  onMove: (x: number, z: number) => void;
  onJump: () => void;
  onWrench: () => void;
}

const STICK_MAX_RADIUS = 44;

export const TouchControls: React.FC<TouchControlsProps> = ({ onMove, onJump, onWrench }) => {
  const padRef = useRef<HTMLDivElement | null>(null);
  const activePointerId = useRef<number | null>(null);
  const centerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const [knobOffset, setKnobOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [jumpActive, setJumpActive] = useState(false);
  const [wrenchActive, setWrenchActive] = useState(false);

  const updateStickFromPoint = (clientX: number, clientY: number) => {
    const dx = clientX - centerRef.current.x;
    const dy = clientY - centerRef.current.y;
    const dist = Math.hypot(dx, dy);
    const clampedDist = Math.min(dist, STICK_MAX_RADIUS);
    const angle = Math.atan2(dy, dx);
    const ox = Math.cos(angle) * clampedDist;
    const oy = Math.sin(angle) * clampedDist;

    setKnobOffset({ x: ox, y: oy });

    const normX = ox / STICK_MAX_RADIUS;
    const normZ = oy / STICK_MAX_RADIUS;
    // Small inner deadzone for crisp stops
    const mag = Math.hypot(normX, normZ);
    if (mag < 0.14) {
      onMove(0, 0);
    } else {
      onMove(normX, normZ);
    }
  };

  const handleStickDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerId.current !== null) return;
    e.preventDefault();
    const rect = padRef.current?.getBoundingClientRect();
    if (!rect) return;
    activePointerId.current = e.pointerId;
    centerRef.current = {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
    updateStickFromPoint(e.clientX, e.clientY);
  };

  const handleStickMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerId.current !== e.pointerId) return;
    e.preventDefault();
    updateStickFromPoint(e.clientX, e.clientY);
  };

  const handleStickRelease = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerId.current !== e.pointerId) return;
    e.preventDefault();
    activePointerId.current = null;
    setKnobOffset({ x: 0, y: 0 });
    onMove(0, 0);
  };

  const handleJumpDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    setJumpActive(true);
    onJump();
  };

  const handleWrenchDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    setWrenchActive(true);
    onWrench();
  };

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex items-end justify-between px-4 pb-5 sm:px-7 sm:pb-7 safe-bottom safe-left safe-right">
      {/* Left Thumb: 360-degree Analog Brass Thumbstick */}
      <div
        ref={padRef}
        onPointerDown={handleStickDown}
        onPointerMove={handleStickMove}
        onPointerUp={handleStickRelease}
        onPointerCancel={handleStickRelease}
        role="application"
        aria-label="Movement joystick"
        className="pointer-events-auto touch-surface relative flex h-32 w-32 sm:h-36 sm:w-36 items-center justify-center rounded-full border-2 border-[#d9a441]/55 bg-[#1c1815]/70 shadow-lg"
      >
        {/* Crosshair guide notches */}
        <div className="pointer-events-none absolute inset-4 rounded-full border border-[#d9a441]/25" />
        <div className="pointer-events-none absolute top-2.5 h-2 w-0.5 bg-[#d9a441]/45" />
        <div className="pointer-events-none absolute bottom-2.5 h-2 w-0.5 bg-[#d9a441]/45" />
        <div className="pointer-events-none absolute left-2.5 h-0.5 w-2 bg-[#d9a441]/45" />
        <div className="pointer-events-none absolute right-2.5 h-0.5 w-2 bg-[#d9a441]/45" />

        {/* Draggable Thumb Puck */}
        <div
          style={{
            transform: `translate3d(${knobOffset.x}px, ${knobOffset.y}px, 0)`,
          }}
          className="pointer-events-none flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-full border-2 border-[#f4cc6a] bg-[#c98f32] shadow-md transition-transform duration-75 ease-out"
        >
          <div className="h-5 w-5 rounded-full border border-[#fff2cf]/60 bg-[#e6b355]" />
        </div>
      </div>

      {/* Right Thumb: Wrench + Jump Action Buttons */}
      <div className="pointer-events-auto flex items-end gap-3.5 sm:gap-5">
        <button
          type="button"
          onPointerDown={handleWrenchDown}
          onPointerUp={() => setWrenchActive(false)}
          onPointerCancel={() => setWrenchActive(false)}
          onPointerLeave={() => setWrenchActive(false)}
          aria-label="Swing Wrench"
          className={`touch-surface mb-6 flex h-16 w-16 sm:h-[72px] sm:w-[72px] flex-col items-center justify-center rounded-full border-2 border-[#f09b7c] bg-[#b83b2c]/90 text-[#faf6ee] shadow-lg transition-transform duration-100 ${
            wrenchActive ? 'scale-92 bg-[#d44635]' : ''
          }`}
        >
          <Wrench className="h-6 w-6" strokeWidth={2.3} />
          <span className="mt-0.5 text-[10px] font-semibold tracking-wide">Wrench</span>
        </button>

        <button
          type="button"
          onPointerDown={handleJumpDown}
          onPointerUp={() => setJumpActive(false)}
          onPointerCancel={() => setJumpActive(false)}
          onPointerLeave={() => setJumpActive(false)}
          aria-label="Jump"
          className={`touch-surface flex h-[74px] w-[74px] sm:h-20 sm:w-20 flex-col items-center justify-center rounded-full border-2 border-[#fae09e] bg-[#d99b32]/92 text-[#1c1815] shadow-lg transition-transform duration-100 ${
            jumpActive ? 'scale-92 bg-[#f0b446]' : ''
          }`}
        >
          <ArrowUp className="h-7 w-7" strokeWidth={2.7} />
          <span className="text-[11px] font-bold tracking-wide">Jump</span>
        </button>
      </div>
    </div>
  );
};
