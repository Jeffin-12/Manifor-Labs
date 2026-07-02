'use client';

import type { SpecimenDescriptor } from '@/lib/specimen-types';

// The part of the shell every presentation shares: title, metadata,
// telemetry chrome, and the single mount point the inspector renders
// into. No inspector may reach outside this content region to alter
// layout -- it only ever renders as `children` of whatever frame
// (desktop panel or mobile sheet) is currently hosting it.
export default function InspectionShellContent({
  descriptor,
  onClose,
}: {
  descriptor: SpecimenDescriptor;
  onClose: () => void;
}) {
  const Inspector = descriptor.inspector;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          gap: 12,
          padding: '20px 22px',
          borderBottom: '1px solid var(--paper-hairline)',
        }}
      >
        <div>
          <div
            className="mono"
            style={{
              fontSize: 10,
              letterSpacing: '0.14em',
              color: 'var(--ink-faint)',
              marginBottom: 8,
            }}
          >
            SPECIMEN — {descriptor.kind.toUpperCase()}
          </div>
          <div style={{ fontSize: 17, fontWeight: 600, color: 'var(--ink)' }}>
            {descriptor.title}
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close inspection"
          className="mono"
          style={{
            background: 'none',
            border: '1px solid var(--paper-hairline)',
            color: 'var(--ink-dim)',
            fontSize: 11,
            letterSpacing: '0.08em',
            padding: '6px 10px',
            cursor: 'pointer',
            flexShrink: 0,
          }}
        >
          CLOSE
        </button>
      </div>

      {Object.keys(descriptor.metadata).length > 0 && (
        <div
          className="mono"
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 8,
            padding: '14px 22px',
            borderBottom: '1px solid var(--paper-hairline)',
            fontSize: 11,
            color: 'var(--ink-faint)',
          }}
        >
          {Object.entries(descriptor.metadata).map(([key, value]) => (
            <div key={key}>
              {key.toUpperCase()}: <span style={{ color: 'var(--ink-dim)' }}>{value}</span>
            </div>
          ))}
        </div>
      )}

      <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', padding: '20px 22px' }}>
        <Inspector specimenId={descriptor.id} />
      </div>
    </div>
  );
}
