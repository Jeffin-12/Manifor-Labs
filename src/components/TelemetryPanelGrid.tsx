'use client';

import { useSceneStore } from '@/lib/scene-store';
import { useInstrumentStore } from '@/lib/instrument-store';

function Panel({ label, value, unit }: { label: string; value: string; unit?: string }) {
  return (
    <div style={{ background: 'var(--void)', padding: '22px 24px' }}>
      <div
        className="mono"
        style={{
          fontSize: 11,
          letterSpacing: '0.12em',
          color: 'var(--fg-faint)',
          marginBottom: 14,
        }}
      >
        {label}
      </div>
      <div className="mono" style={{ fontSize: 26, color: 'var(--fg)' }}>
        {value}
        {unit && (
          <span style={{ fontSize: 13, color: 'var(--fg-dim)', marginLeft: 8 }}>{unit}</span>
        )}
      </div>
    </div>
  );
}

// Every number here describes the render itself — no invented metrics.
export default function TelemetryPanelGrid() {
  const totalPoints = useSceneStore((s) => s.totalPoints);
  const pointsInBand = useSceneStore((s) => s.pointsInBand);
  const cameraZ = useSceneStore((s) => s.cameraZ);
  const section = useInstrumentStore((s) => s.section);

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
        gap: 1,
        background: 'var(--hairline)',
        border: '1px solid var(--hairline)',
      }}
    >
      <Panel label="VOLUME" value={totalPoints.toLocaleString()} unit="POINTS" />
      <Panel label="IN FOCAL BAND" value={pointsInBand.toLocaleString()} unit="ACTIVE" />
      <Panel label="SCAN DEPTH (Z)" value={cameraZ.toFixed(2)} unit="m" />
      <Panel label="SECTOR" value={section} />
    </div>
  );
}
