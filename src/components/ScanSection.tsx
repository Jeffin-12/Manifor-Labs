'use client';

import { useEffect, useRef } from 'react';
import { useInstrumentStore } from '@/lib/instrument-store';

/**
 * Registers a section of the homepage "scan" with the telemetry HUD: while
 * more than half of it is in view, SECT: reflects this section's id.
 */
export default function ScanSection({
  id,
  children,
}: {
  id: string;
  children?: React.ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  const setSection = useInstrumentStore((s) => s.setSection);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setSection(id);
        }
      },
      { threshold: 0.5 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [id, setSection]);

  return (
    <section ref={ref} data-section={id} style={{ position: 'relative' }}>
      {children}
    </section>
  );
}
