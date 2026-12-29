import React, { useMemo, useState } from 'react';
import { CHARM_BY_ID } from '../lib/constants';
import type { CapsuleBead } from '../types/capsule';

interface ConstellationSkyProps {
  beads: CapsuleBead[];
  shootingKey: number;
  highlightPulse: boolean;
}

interface StarNode {
  id: string;
  x: number;
  y: number;
  r: number;
  label: string;
  index: number;
  delay: string;
}

function hashStr(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function rand(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

export const ConstellationSky: React.FC<ConstellationSkyProps> = ({
  beads,
  shootingKey,
  highlightPulse,
}) => {
  const [hoveredStar, setHoveredStar] = useState<StarNode | null>(null);

  // Place each sealed message as a real star flanking the central capsule
  const stars = useMemo<StarNode[]>(() => {
    const visible = beads.slice(-24);
    return visible.map((bead, idx) => {
      const h = hashStr(bead.entryId);
      const sideLeft = idx % 2 === 0;
      const rx = rand(h + 1);
      const ry = rand(h + 2);
      // Keep center (34%–66%) clear so the glass capsule stays unobstructed
      const x = sideLeft ? 8 + rx * 23 : 69 + rx * 23;
      const y = 14 + ry * 62;
      const charm = CHARM_BY_ID[bead.style] || CHARM_BY_ID['love-letter'];
      return {
        id: bead.entryId,
        x,
        y,
        r: bead.style === 'star' || bead.style === 'moon' ? 3.2 : 2.5,
        label: charm.label,
        index: idx + 1,
        delay: `${(idx % 6) * 0.65}s`,
      };
    });
  }, [beads]);

  const leftStars = stars.filter((s) => s.x < 50).sort((a, b) => a.y - b.y);
  const rightStars = stars.filter((s) => s.x >= 50).sort((a, b) => a.y - b.y);

  return (
    <div
      aria-hidden="false"
      className="pointer-events-none fixed inset-0 z-[1] overflow-hidden"
    >
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="w-full h-full"
      >
        <defs>
          <radialGradient id="star-glow">
            <stop offset="0%" stopColor="#f7e7c0" stopOpacity="0.9" />
            <stop offset="45%" stopColor="#e5c98f" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#e5c98f" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Gossamer constellation threads linking sealed memories */}
        {leftStars.slice(0, -1).map((s, i) => {
          const next = leftStars[i + 1];
          return (
            <line
              key={`l-${s.id}`}
              x1={s.x}
              y1={s.y}
              x2={next.x}
              y2={next.y}
              stroke="#e5c98f"
              strokeOpacity={highlightPulse ? 0.42 : 0.14}
              strokeWidth="0.12"
              className="transition-all duration-700"
            />
          );
        })}
        {rightStars.slice(0, -1).map((s, i) => {
          const next = rightStars[i + 1];
          return (
            <line
              key={`r-${s.id}`}
              x1={s.x}
              y1={s.y}
              x2={next.x}
              y2={next.y}
              stroke="#d4dff5"
              strokeOpacity={highlightPulse ? 0.42 : 0.14}
              strokeWidth="0.12"
              className="transition-all duration-700"
            />
          );
        })}

        {/* Individual constellation stars representing each sealed message */}
        {stars.map((star) => (
          <g
            key={star.id}
            className="pointer-events-auto cursor-pointer"
            onMouseEnter={() => setHoveredStar(star)}
            onMouseLeave={() => setHoveredStar(null)}
            onClick={() => setHoveredStar((prev) => (prev?.id === star.id ? null : star))}
          >
            <circle
              cx={star.x}
              cy={star.y}
              r={hoveredStar?.id === star.id ? 2.2 : highlightPulse ? 1.8 : 1.1}
              fill="url(#star-glow)"
              className="transition-all duration-500"
            />
            <circle
              cx={star.x}
              cy={star.y}
              r={star.r * 0.13}
              fill={star.x < 50 ? '#f7e7c0' : '#eef3ff'}
              className="animate-twinkle"
              style={{ animationDelay: star.delay }}
            />
          </g>
        ))}
      </svg>

      {/* Luminous shooting star streak when dropping a charm or shaking */}
      {shootingKey > 0 && (
        <div
          key={shootingKey}
          aria-hidden="true"
          className="animate-shooting-star pointer-events-none absolute top-[18%] left-[12%] h-[2px] w-40 rounded-full bg-gradient-to-r from-transparent via-[#f6e4bc] to-white shadow-[0_0_16px_rgba(246,228,188,0.85)]"
        />
      )}

      {/* Subtle floating tooltip when a visitor hovers/taps a constellation star */}
      {hoveredStar && (
        <div
          className="pointer-events-none fixed z-20 rounded-xl border border-[#e5c98f]/35 bg-[#121726]/92 backdrop-blur-md px-3.5 py-2 text-xs text-[#f3f5fa] shadow-xl whitespace-nowrap"
          style={{
            left: `clamp(16px, ${hoveredStar.x}%, calc(100vw - 180px))`,
            top: `max(76px, calc(${hoveredStar.y}% - 44px))`,
          }}
        >
          <span className="text-[#e5c98f] font-medium">{hoveredStar.label}</span>
          <span aria-hidden="true" className="mx-1.5 text-white/30">·</span>
          <span className="font-mono text-[#b5bfd6] tabular-nums">
            #{String(hoveredStar.index).padStart(2, '0')}
          </span>
        </div>
      )}
    </div>
  );
};
