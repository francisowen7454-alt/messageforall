import React, { useEffect, useRef, useState } from 'react';

interface CountdownClockProps {
  unlockAtIso: string;
  seasonYear: number;
  onUnlockReached?: () => void;
}

interface TimeParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  reached: boolean;
}

function computeRemaining(targetIso: string): TimeParts {
  const targetMs = Date.parse(targetIso);
  const nowMs = Date.now();
  if (Number.isNaN(targetMs) || nowMs >= targetMs) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, reached: true };
  }
  const diff = Math.floor((targetMs - nowMs) / 1000);
  const days = Math.floor(diff / 86400);
  const hours = Math.floor((diff % 86400) / 3600);
  const minutes = Math.floor((diff % 3600) / 60);
  const seconds = diff % 60;
  return { days, hours, minutes, seconds, reached: false };
}

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

export const CountdownClock: React.FC<CountdownClockProps> = ({
  unlockAtIso,
  seasonYear,
  onUnlockReached,
}) => {
  const [time, setTime] = useState<TimeParts>(() => computeRemaining(unlockAtIso));
  const firedRef = useRef(false);

  useEffect(() => {
    firedRef.current = false;
    const initial = computeRemaining(unlockAtIso);
    setTime(initial);
    if (initial.reached && onUnlockReached && !firedRef.current) {
      firedRef.current = true;
      onUnlockReached();
    }
    const timer = window.setInterval(() => {
      const next = computeRemaining(unlockAtIso);
      setTime(next);
      if (next.reached && onUnlockReached && !firedRef.current) {
        firedRef.current = true;
        onUnlockReached();
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [unlockAtIso, onUnlockReached]);

  if (time.reached) {
    return (
      <p className="text-sm font-medium text-[#e5c98f] tracking-wide">
        Ready to unseal for {seasonYear}
      </p>
    );
  }

  return (
    <div
      role="timer"
      aria-live="off"
      className="flex items-center justify-center gap-3 sm:gap-5 font-mono text-sm sm:text-base tabular-nums text-[#d8dfef]"
    >
      <div className="flex items-baseline gap-1">
        <span className="text-lg sm:text-xl font-medium text-[#f5f7fc]">{pad(time.days)}</span>
        <span className="text-xs text-[#8d98b5]">d</span>
      </div>
      <span aria-hidden="true" className="text-white/25">
        ·
      </span>
      <div className="flex items-baseline gap-1">
        <span className="text-lg sm:text-xl font-medium text-[#f5f7fc]">{pad(time.hours)}</span>
        <span className="text-xs text-[#8d98b5]">h</span>
      </div>
      <span aria-hidden="true" className="text-white/25">
        ·
      </span>
      <div className="flex items-baseline gap-1">
        <span className="text-lg sm:text-xl font-medium text-[#f5f7fc]">{pad(time.minutes)}</span>
        <span className="text-xs text-[#8d98b5]">m</span>
      </div>
      <span aria-hidden="true" className="text-white/25">
        ·
      </span>
      <div className="flex items-baseline gap-1">
        <span className="text-lg sm:text-xl font-medium text-[#e5c98f]">{pad(time.seconds)}</span>
        <span className="text-xs text-[#8d98b5]">s</span>
      </div>
    </div>
  );
};
