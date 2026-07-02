'use client';

import { useSpecimen, updateSpecimen } from '@/lib/specimen-store';
import FocalBandFigure from './FocalBandFigure';

const sliderStyle: React.CSSProperties = { width: '100%' };

// This satisfies the SpecimenDescriptor's `inspector` contract: a
// component taking only `specimenId`. It reads and writes specimen-store
// directly -- there is no local React state duplicating slice/threshold,
// so a change made here and a change made by hovering the inline figure
// are the same write to the same field, not two things to reconcile.
export default function FocalBandInspector({ specimenId }: { specimenId: string }) {
  const slice = useSpecimen(specimenId, (s) => s.slice);
  const threshold = useSpecimen(specimenId, (s) => s.threshold);
  const hovered = useSpecimen(specimenId, (s) => s.hoveredPixel);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <FocalBandFigure specimenId={specimenId} />

      <label className="mono" style={{ fontSize: 11, color: 'var(--ink-faint)' }}>
        SLICE {String(slice).padStart(2, '0')}
        <input
          type="range"
          min={0}
          max={4}
          step={1}
          value={slice}
          onChange={(e) => updateSpecimen(specimenId, { slice: Number(e.target.value) })}
          style={sliderStyle}
        />
      </label>

      <label className="mono" style={{ fontSize: 11, color: 'var(--ink-faint)' }}>
        THRESHOLD {threshold.toFixed(2)}
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={threshold}
          onChange={(e) => updateSpecimen(specimenId, { threshold: Number(e.target.value) })}
          style={sliderStyle}
        />
      </label>

      <div
        className="mono"
        style={{
          fontSize: 11,
          color: 'var(--ink-dim)',
          borderTop: '1px solid var(--paper-hairline)',
          paddingTop: 12,
        }}
      >
        {hovered
          ? `READING AT INDEX ${hovered.x}: ${hovered.y.toFixed(3)}`
          : 'HOVER THE FIGURE TO SAMPLE A READING'}
      </div>
    </div>
  );
}
