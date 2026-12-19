import React, { useEffect, useRef, useState } from 'react';
import {
  MAX_WHEEL_DEG,
  springWheelTowardCenter,
  unwrapAngleDelta,
  wheelDegToSteer,
} from '../game/controls/steering';

interface SteeringWheelProps {
  onSteerChange: (steer: number) => void;
}

export const SteeringWheel: React.FC<SteeringWheelProps> = ({ onSteerChange }) => {
  const wheelRef = useRef<HTMLDivElement | null>(null);
  const angleRef = useRef(0);
  const activePointerId = useRef<number | null>(null);
  const lastPointerAngle = useRef(0);
  const lastClientX = useRef(0);
  const onSteerRef = useRef(onSteerChange);
  onSteerRef.current = onSteerChange;

  const [displayAngle, setDisplayAngle] = useState(0);

  // Smooth spring return back to center when finger lifts
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (activePointerId.current === null && Math.abs(angleRef.current) > 0.01) {
        const next = springWheelTowardCenter(angleRef.current, dt);
        angleRef.current = next;
        setDisplayAngle(next);
        onSteerRef.current(wheelDegToSteer(next));
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  const getPointerAngle = (clientX: number, clientY: number): number => {
    const el = wheelRef.current;
    if (!el) return 0;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    return Math.atan2(clientY - cy, clientX - cx);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerId.current !== null) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    activePointerId.current = e.pointerId;
    lastPointerAngle.current = getPointerAngle(e.clientX, e.clientY);
    lastClientX.current = e.clientX;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerId.current !== e.pointerId) return;
    const el = wheelRef.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const distFromCenter = Math.hypot(e.clientX - cx, e.clientY - cy);

    let deltaDeg = 0;
    if (distFromCenter > rect.width * 0.2) {
      // Circular rotation around wheel hub
      const curAngle = Math.atan2(e.clientY - cy, e.clientX - cx);
      const deltaRad = unwrapAngleDelta(lastPointerAngle.current, curAngle);
      deltaDeg = (deltaRad * 180) / Math.PI;
      lastPointerAngle.current = curAngle;
    } else {
      // Near hub fallback: smooth horizontal swipe
      deltaDeg = (e.clientX - lastClientX.current) * 1.15;
    }
    lastClientX.current = e.clientX;

    const clamped = Math.max(-MAX_WHEEL_DEG, Math.min(MAX_WHEEL_DEG, angleRef.current + deltaDeg));
    angleRef.current = clamped;
    setDisplayAngle(clamped);
    onSteerRef.current(wheelDegToSteer(clamped));
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerId.current !== e.pointerId) return;
    activePointerId.current = null;
  };

  return (
    <div className="flex flex-col items-center gap-1.5 touch-control">
      <div
        ref={wheelRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        role="slider"
        aria-label="دركسيون التوجيه"
        aria-valuemin={-MAX_WHEEL_DEG}
        aria-valuemax={MAX_WHEEL_DEG}
        aria-valuenow={Math.round(displayAngle)}
        className="touch-control relative w-36 h-36 sm:w-44 sm:h-44 rounded-full flex items-center justify-center cursor-grab active:cursor-grabbing"
      >
        <svg
          viewBox="0 0 200 200"
          className="w-full h-full drop-shadow-[0_12px_26px_rgba(2,6,23,0.75)]"
          style={{ transform: `rotate(${displayAngle}deg)` }}
        >
          <defs>
            <linearGradient id="rimGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#334155" />
              <stop offset="50%" stopColor="#0f172a" />
              <stop offset="100%" stopColor="#1e293b" />
            </linearGradient>
            <linearGradient id="spokeGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#94a3b8" />
              <stop offset="50%" stopColor="#334155" />
              <stop offset="100%" stopColor="#1e293b" />
            </linearGradient>
          </defs>
          {/* Outer leather rim */}
          <circle cx="100" cy="100" r="82" fill="none" stroke="url(#rimGrad)" strokeWidth="22" />
          <circle cx="100" cy="100" r="93" fill="none" stroke="rgba(148,163,184,0.35)" strokeWidth="1.5" />
          <circle cx="100" cy="100" r="71" fill="none" stroke="rgba(15,23,42,0.85)" strokeWidth="2" />
          {/* Top center racing marker */}
          <rect x="93" y="8" width="14" height="22" rx="3" fill="#38bdf8" />
          {/* Grip accents */}
          <path d="M24 72 A82 82 0 0 0 24 128" fill="none" stroke="rgba(56,189,248,0.45)" strokeWidth="4" strokeLinecap="round" />
          <path d="M176 72 A82 82 0 0 1 176 128" fill="none" stroke="rgba(56,189,248,0.45)" strokeWidth="4" strokeLinecap="round" />
          {/* Three metallic spokes */}
          <path d="M24 94 H82 V112 H26 Z" fill="url(#spokeGrad)" />
          <path d="M118 94 H176 L174 112 H118 Z" fill="url(#spokeGrad)" />
          <path d="M88 122 H112 L106 178 H94 Z" fill="url(#spokeGrad)" />
          {/* Center hub */}
          <circle cx="100" cy="100" r="28" fill="#0f172a" stroke="#475569" strokeWidth="3" />
          <circle cx="100" cy="100" r="16" fill="#1e293b" stroke="#38bdf8" strokeWidth="2" />
          <circle cx="100" cy="100" r="5" fill="#f59e0b" />
        </svg>
      </div>
      <span className="font-num text-[11px] font-semibold text-slate-300/90">
        {Math.round(displayAngle)}°
      </span>
    </div>
  );
};
