import React, { useMemo } from 'react';
import { CHARM_BY_ID, SKIN_BY_ID } from '../lib/constants';
import type { CapsuleBead, CapsuleSkin } from '../types/capsule';

interface CapsuleVesselProps {
  skin: CapsuleSkin;
  seasonYear: number;
  beads: CapsuleBead[];
  isShaking: boolean;
  shakeSeed: number;
  newlyDroppedId: string | null;
  onShake: () => void;
  compact?: boolean;
}

interface BeadPosition {
  id: string;
  leftPct: number;
  bottomPct: number;
  rotateDeg: number;
  sizePct: number;
  zIndex: number;
  delayMs: number;
}

function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function seededRandom(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

export const CapsuleVessel: React.FC<CapsuleVesselProps> = ({
  skin,
  seasonYear,
  beads,
  isShaking,
  shakeSeed,
  newlyDroppedId,
  onShake,
  compact = false,
}) => {
  const skinMeta = SKIN_BY_ID[skin] || SKIN_BY_ID.midnight;

  // Deterministic packing at the base of the capsule with lively redistribution on shake
  const positions = useMemo<BeadPosition[]>(() => {
    const visible = beads.slice(-28);
    const total = visible.length;

    return visible.map((bead, index) => {
      const baseHash = hashString(bead.entryId);
      const r1 = seededRandom(baseHash + shakeSeed * 31 + 1);
      const r2 = seededRandom(baseHash + shakeSeed * 47 + 2);
      const r3 = seededRandom(baseHash + shakeSeed * 73 + 3);

      // Arrange beads inside the lower rounded dome of the glass capsule
      const row = Math.floor(index / 4);
      const col = index % 4;
      const itemsInRow = Math.min(4, total - row * 4);
      const rowCenterOffset = (col - (itemsInRow - 1) / 2) * (itemsInRow === 1 ? 0 : 18);
      const jitterX = (r1 - 0.5) * 18;
      const leftPct = Math.max(18, Math.min(82, 50 + rowCenterOffset + jitterX));

      const baseBottom = 3 + row * 9.5 + (r2 - 0.5) * 3.5;
      const shakeLift = isShaking ? 14 + r3 * 22 : 0;
      const bottomPct = Math.max(2.5, Math.min(44, baseBottom + shakeLift));

      const rotateDeg = (r3 - 0.5) * (isShaking ? 86 : 36);
      const sizePct = total > 14 ? 20 : 25;

      return {
        id: bead.entryId,
        leftPct,
        bottomPct,
        rotateDeg,
        sizePct,
        zIndex: row + 2,
        delayMs: (index % 5) * 30,
      };
    });
  }, [beads, isShaking, shakeSeed]);

  return (
    <div className={`relative flex flex-col items-center justify-center select-none ${compact ? 'scale-90' : ''}`}>
      {/* Ambient skin-matched halo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-12 rounded-full blur-3xl transition-all duration-700"
        style={{ background: skinMeta.glow }}
      />

      {/* Interactive vessel container */}
      <button
        type="button"
        onClick={onShake}
        aria-label="Shake capsule to tumble charms"
        className={`group relative focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e5c98f]/70 focus-visible:ring-offset-4 focus-visible:ring-offset-[#0b0e17] rounded-full cursor-pointer transition-transform ${
          isShaking ? 'animate-capsule-shake' : 'animate-capsule-float hover:scale-[1.018] active:scale-[0.985]'
        }`}
        style={{
          width: compact ? '210px' : '278px',
          height: compact ? '380px' : '492px',
        }}
      >
        {/* Outer silhouette border & shadow */}
        <div
          className="relative h-full w-full rounded-[999px] overflow-hidden shadow-[0_32px_80px_-16px_rgba(0,0,0,0.85)] transition-all duration-500"
          style={{
            background: skinMeta.vesselBg,
            boxShadow: `inset 0 1px 0 0 ${skinMeta.rimHighlight}, inset 0 -24px 54px rgba(0,0,0,0.68), 0 36px 90px -20px rgba(0,0,0,0.88)`,
            border: `1px solid ${skinMeta.rimHighlight}`,
          }}
        >
          {/* Upper internal starlight reflection dome */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[44%]"
            style={{
              background:
                'radial-gradient(85% 95% at 50% 10%, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0.03) 58%, transparent 100%)',
            }}
          />

          {/* Tiny internal suspended starlight specks */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            <span
              className="absolute left-[22%] top-[18%] h-1 w-1 rounded-full bg-white/70 animate-twinkle"
              style={{ animationDelay: '0s' }}
            />
            <span
              className="absolute left-[74%] top-[24%] h-1 w-1 rounded-full bg-[#e5c98f]/80 animate-twinkle"
              style={{ animationDelay: '1.1s' }}
            />
            <span
              className="absolute left-[38%] top-[34%] h-0.5 w-0.5 rounded-full bg-white/60 animate-twinkle"
              style={{ animationDelay: '2.2s' }}
            />
            <span
              className="absolute left-[66%] top-[62%] h-0.5 w-0.5 rounded-full bg-white/50 animate-twinkle"
              style={{ animationDelay: '1.7s' }}
            />
          </div>

          {/* Subtle engraved top seal cap mark */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 opacity-55"
          >
            <div className="h-[1px] w-8 bg-white/40" />
            <span className="font-mono text-[9px] tracking-[0.26em] text-white/70 tabular-nums">
              NO. 01
            </span>
          </div>

          {/* Subtle inner chamber floor shadow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[36%]"
            style={{
              background:
                'radial-gradient(85% 90% at 50% 100%, rgba(0,0,0,0.65) 0%, rgba(0,0,0,0.18) 65%, transparent 100%)',
            }}
          />

          {/* Keepsake charms resting / tumbling inside the glass */}
          <div className="absolute inset-0 overflow-hidden rounded-[999px]">
            {beads.length === 0 ? (
              <div className="absolute bottom-14 inset-x-6 text-center pointer-events-none">
                <p className="font-display italic text-lg text-white/45">
                  Waiting for the first charm
                </p>
              </div>
            ) : (
              beads.slice(-28).map((bead, index) => {
                const pos = positions[index];
                if (!pos) return null;
                const charm = CHARM_BY_ID[bead.style] || CHARM_BY_ID['love-letter'];
                const isNew = bead.entryId === newlyDroppedId;

                return (
                  <div
                    key={bead.entryId}
                    className={`pointer-events-none absolute transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isNew ? 'animate-charm-drop' : ''
                    }`}
                    style={{
                      left: `${pos.leftPct}%`,
                      bottom: `${pos.bottomPct}%`,
                      width: `${pos.sizePct}%`,
                      aspectRatio: '1 / 1',
                      zIndex: pos.zIndex,
                      transform: `translate(-50%, 0) rotate(${pos.rotateDeg}deg)`,
                      transitionDelay: `${pos.delayMs}ms`,
                    }}
                  >
                    <div className="relative h-full w-full flex items-center justify-center rounded-full">
                      <img
                        src={charm.image}
                        alt={charm.label}
                        draggable={false}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-contain charm-blend drop-shadow-[0_4px_10px_rgba(0,0,0,0.65)]"
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Front curved specular highlights */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-[10%] top-[8%] bottom-[12%] w-[12%] rounded-full opacity-50"
            style={{
              background:
                'linear-gradient(180deg, rgba(255,255,255,0.45) 0%, rgba(255,255,255,0.12) 45%, rgba(255,255,255,0.0) 100%)',
              filter: 'blur(3px)',
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-[10%] top-[14%] bottom-[18%] w-[4%] rounded-full opacity-35"
            style={{
              background:
                'linear-gradient(180deg, rgba(255,255,255,0.32) 0%, rgba(255,255,255,0.04) 55%, rgba(255,255,255,0) 100%)',
              filter: 'blur(2px)',
            }}
          />

          {/* Metallic sealing waist band stamped with target year */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-[46%] -translate-y-1/2 z-20 flex items-center justify-center h-11 shadow-[0_8px_22px_rgba(0,0,0,0.6)]"
            style={{
              background: skinMeta.beltBg,
              borderTop: '1px solid rgba(255,255,255,0.65)',
              borderBottom: '1px solid rgba(0,0,0,0.35)',
            }}
          >
            <div className="w-full h-full flex items-center justify-center relative">
              <div className="absolute inset-x-0 top-[3px] h-[1px] bg-white/40" />
              <div className="absolute inset-x-0 bottom-[3px] h-[1px] bg-black/20" />
              <span
                className="font-display text-2xl font-bold tracking-[0.22em] tabular-nums pl-[0.22em]"
                style={{ color: skinMeta.beltText }}
              >
                {seasonYear}
              </span>
            </div>
          </div>

          {/* Subtle sheen on hover */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[999px] opacity-0 group-hover:opacity-100 transition-opacity duration-500"
            style={{
              background:
                'linear-gradient(135deg, rgba(255,255,255,0.08) 0%, transparent 45%, rgba(229,201,143,0.08) 100%)',
            }}
          />
        </div>
      </button>

      {/* Soft contact shadow grounded under capsule */}
      <div
        aria-hidden="true"
        className="mt-5 h-4 w-40 rounded-full bg-black/60 blur-xl transition-all duration-500"
        style={{ transform: isShaking ? 'scaleX(1.14)' : 'scaleX(1)' }}
      />
    </div>
  );
};
