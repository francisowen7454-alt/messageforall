import React, { useEffect, useRef, useState } from 'react';
import { Lock } from 'lucide-react';

interface WaxSealButtonProps {
  charmImage: string;
  charmLabel: string;
  senderText: string;
  onBreakSeal: () => void;
  onCancel: () => void;
}

const HOLD_MS = 850;

export const WaxSealButton: React.FC<WaxSealButtonProps> = ({
  charmImage,
  charmLabel,
  senderText,
  onBreakSeal,
  onCancel,
}) => {
  const [progress, setProgress] = useState(0);
  const [holding, setHolding] = useState(false);
  const [broken, setBroken] = useState(false);
  const rafRef = useRef<number | null>(null);
  const startRef = useRef<number | null>(null);

  const stopHold = () => {
    setHolding(false);
    if (rafRef.current) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    startRef.current = null;
    if (!broken) {
      setProgress(0);
    }
  };

  const triggerBreak = () => {
    if (broken) return;
    setBroken(true);
    setProgress(100);
    setHolding(false);
    window.setTimeout(() => {
      onBreakSeal();
    }, 260);
  };

  const startHold = () => {
    if (broken) return;
    setHolding(true);
    startRef.current = performance.now();

    const tick = (now: number) => {
      if (startRef.current === null) return;
      const elapsed = now - startRef.current;
      const pct = Math.min(100, (elapsed / HOLD_MS) * 100);
      setProgress(pct);
      if (pct >= 100) {
        triggerBreak();
        return;
      }
      rafRef.current = window.requestAnimationFrame(tick);
    };

    rafRef.current = window.requestAnimationFrame(tick);
  };

  useEffect(() => {
    return () => {
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (progress / 100) * circumference;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Break wax seal"
    >
      <div className="animate-sheet-up relative w-full max-w-sm rounded-3xl border border-[#e5c98f]/30 bg-[#121726] p-8 text-center shadow-2xl">
        <p className="text-xs text-[#9ea8c2] flex items-center justify-center gap-1.5">
          <Lock className="h-3.5 w-3.5 text-[#e5c98f]" />
          <span>From {senderText}</span>
        </p>

        <h3 className="mt-2 font-display text-3xl font-semibold text-[#f7f4eb]">
          Break your seal
        </h3>
        <p className="mt-1.5 text-sm text-[#9ea8c2]">
          Press and hold the gold wax stamp to unseal this message on your device.
        </p>

        <div className="mt-7 flex items-center justify-center">
          <button
            type="button"
            onPointerDown={startHold}
            onPointerUp={stopHold}
            onPointerLeave={stopHold}
            onPointerCancel={stopHold}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                triggerBreak();
              }
            }}
            aria-label="Hold to break wax seal"
            className={`relative h-36 w-36 rounded-full flex items-center justify-center select-none touch-none cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e5c98f] transition-transform duration-200 ${
              broken
                ? 'scale-115 opacity-0'
                : holding
                ? 'scale-95'
                : 'hover:scale-[1.03]'
            }`}
          >
            {/* Molten gold progress ring */}
            <svg className="absolute inset-0 h-full w-full -rotate-90" viewBox="0 0 132 132">
              <circle
                cx="66"
                cy="66"
                r={radius}
                fill="none"
                stroke="rgba(229,201,143,0.16)"
                strokeWidth="4"
              />
              <circle
                cx="66"
                cy="66"
                r={radius}
                fill="none"
                stroke="#e5c98f"
                strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
              />
            </svg>

            {/* Inner porcelain wax stamp medallion */}
            <div
              className="relative h-24 w-24 rounded-full flex items-center justify-center shadow-[inset_0_2px_10px_rgba(255,255,255,0.22),0_12px_30px_rgba(0,0,0,0.65)]"
              style={{
                background: holding
                  ? 'radial-gradient(circle at 35% 30%, #f5dfb0 0%, #c89f54 62%, #7d5f2c 100%)'
                  : 'radial-gradient(circle at 35% 30%, #ead19b 0%, #b38a45 64%, #6a4f23 100%)',
              }}
            >
              <img
                src={charmImage}
                alt={charmLabel}
                draggable={false}
                referrerPolicy="no-referrer"
                className="h-14 w-14 object-contain rounded-full charm-blend drop-shadow-md"
              />
            </div>
          </button>
        </div>

        <p className="mt-4 font-mono text-xs text-[#e5c98f] tabular-nums min-h-[18px]">
          {broken ? 'Unsealed' : holding ? `${Math.round(progress)}%` : 'Hold to open'}
        </p>

        <button
          type="button"
          onClick={onCancel}
          className="mt-5 min-h-[42px] px-5 rounded-xl text-sm text-[#9ea8c2] hover:text-white transition-colors"
        >
          Keep sealed
        </button>
      </div>
    </div>
  );
};
