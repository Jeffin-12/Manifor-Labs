'use client';

import { useSpecimen, updateSpecimen } from '@/lib/specimen-store';
import { DEFAULT_SPECIMEN_STATE } from '@/lib/specimen-types';

const BAR_COUNT = 32;

function hash(a: number, b: number) {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - Math.floor(s);
}

function readings(slice: number) {
  return Array.from({ length: BAR_COUNT }, (_, i) => hash(i, slice * 7.3 + 1));
}

// Both the inline figure and the inspector panel render this same
// component against the same specimenId -- there is no separate "figure
// view" and "inspector view" of the data, only one visualization reading
// specimen-store, mounted twice.
export default function FocalBandFigure({
  specimenId,
  interactive = true,
}: {
  specimenId: string;
  interactive?: boolean;
}) {
  const slice = useSpecimen(specimenId, (s) => s.slice);
  const threshold = useSpecimen(specimenId, (s) => s.threshold);
  const hoveredX = useSpecimen(specimenId, (s) => s.hoveredPixel?.x);

  const bars = readings(slice);
  const thresholdY = 100 * (1 - threshold);

  return (
    <svg
      viewBox="0 0 320 100"
      style={{ width: '100%', height: 'auto', display: 'block', background: 'var(--paper)' }}
      onPointerLeave={
        interactive ? () => updateSpecimen(specimenId, { hoveredPixel: undefined }) : undefined
      }
    >
      {bars.map((v, i) => {
        const active = v > threshold;
        const isHovered = hoveredX === i;
        return (
          <rect
            key={i}
            x={i * 10}
            y={100 * (1 - v)}
            width={7}
            height={Math.max(1, 100 * v)}
            fill={active ? 'var(--accent-on-paper)' : 'var(--ink-faint)'}
            opacity={isHovered ? 1 : active ? 0.85 : 0.45}
            onPointerEnter={
              interactive ? () => updateSpecimen(specimenId, { hoveredPixel: { x: i, y: v } }) : undefined
            }
          />
        );
      })}
      <line
        x1={0}
        x2={320}
        y1={thresholdY}
        y2={thresholdY}
        stroke="var(--accent-on-paper)"
        strokeWidth={1}
        strokeDasharray="3 3"
      />
    </svg>
  );
}

// Used only as the pre-hydration / no-JS fallback: the identical renderer,
// pinned to default state, with no event handlers at all. Same visual
// language, same scientific reading -- just not interactive.
export function FocalBandStaticFallback() {
  const bars = readings(DEFAULT_SPECIMEN_STATE.slice);
  const thresholdY = 100 * (1 - DEFAULT_SPECIMEN_STATE.threshold);
  return (
    <svg
      viewBox="0 0 320 100"
      style={{ width: '100%', height: 'auto', display: 'block', background: 'var(--paper)' }}
    >
      {bars.map((v, i) => (
        <rect
          key={i}
          x={i * 10}
          y={100 * (1 - v)}
          width={7}
          height={Math.max(1, 100 * v)}
          fill={v > DEFAULT_SPECIMEN_STATE.threshold ? 'var(--accent-on-paper)' : 'var(--ink-faint)'}
          opacity={v > DEFAULT_SPECIMEN_STATE.threshold ? 0.85 : 0.45}
        />
      ))}
      <line
        x1={0}
        x2={320}
        y1={thresholdY}
        y2={thresholdY}
        stroke="var(--accent-on-paper)"
        strokeWidth={1}
        strokeDasharray="3 3"
      />
    </svg>
  );
}
