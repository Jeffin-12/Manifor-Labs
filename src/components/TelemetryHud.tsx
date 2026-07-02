'use client';

import { useEffect, useState } from 'react';
import { InstrumentState, useInstrumentStore } from '@/lib/instrument-store';

function formatUtc(d: Date) {
  const hh = String(d.getUTCHours()).padStart(2, '0');
  const mm = String(d.getUTCMinutes()).padStart(2, '0');
  const ss = String(d.getUTCSeconds()).padStart(2, '0');
  return `${hh}:${mm}:${ss} UTC`;
}

const cornerStyle: React.CSSProperties = {
  position: 'fixed',
  fontSize: 11,
  letterSpacing: '0.12em',
  color: 'var(--fg-faint)',
  zIndex: 30,
  pointerEvents: 'none',
  whiteSpace: 'nowrap',
};

// Numeric enum -> its declared name ("STANDBY", "TRACKING", ...), via the
// reverse mapping TypeScript generates automatically for numeric enums —
// no parallel string table to keep in sync.
function stateName(state: InstrumentState): string {
  return InstrumentState[state];
}

export default function TelemetryHud() {
  const state = useInstrumentStore((s) => s.state);
  const section = useInstrumentStore((s) => s.section);
  const scrollProgress = useInstrumentStore((s) => s.scrollProgress);

  // The clock is a once-a-second system heartbeat, independent of the
  // instrument's own state — it keeps ticking even while the instrument
  // itself is powered down, the way a rack light stays on. Starts as null
  // (not `new Date()`) so server-rendered and first-client-render markup
  // match; the real time appears on the first interval tick, up to 1s
  // later, rather than via a synchronous setState in the effect body.
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  // "telemetry freezes" (TRANSITION_OUT) / "no telemetry updates" (DORMANT):
  // the HUD holds its last reading rather than tracking the store through
  // those states. The state name itself is the one reading that must never
  // freeze, so it's read directly above rather than routed through this.
  //
  // Adjusted directly during render (React's documented pattern for
  // deriving state from changed props without a visible extra frame),
  // rather than in an effect: this is synchronizing React state with other
  // React state, not with anything external, so an effect is the wrong
  // tool here even before the cascading-render cost.
  const frozen = state === InstrumentState.TRANSITION_OUT || state === InstrumentState.DORMANT;
  const [reading, setReading] = useState({ section, pct: Math.round(scrollProgress * 100) });
  if (!frozen) {
    const pct = Math.round(scrollProgress * 100);
    if (reading.section !== section || reading.pct !== pct) {
      setReading({ section, pct });
    }
  }

  return (
    <div aria-hidden="true">
      <div className="mono" style={{ ...cornerStyle, top: 24, left: 24 }}>
        SYS.ID: MNFR-2026
      </div>
      <div className="mono" style={{ ...cornerStyle, top: 24, right: 24 }}>
        {now ? formatUtc(now) : '--:--:-- UTC'}
      </div>
      <div className="mono" style={{ ...cornerStyle, bottom: 24, left: 24 }}>
        {stateName(state)} / {reading.section}
      </div>
      <div className="mono" style={{ ...cornerStyle, bottom: 24, right: 24 }}>
        DEPTH: {String(reading.pct).padStart(3, '0')}%
      </div>
    </div>
  );
}
