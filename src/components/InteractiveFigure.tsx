'use client';

import { useRef } from 'react';
import type { ReactNode } from 'react';
import type { SpecimenDescriptor } from '@/lib/specimen-types';
import { useInspectionStore } from '@/lib/inspection-store';
import { useHydrated } from '@/lib/use-hydrated';

export interface InteractiveFigureProps {
  descriptor: SpecimenDescriptor;
  /** Required, not optional: a figure with no fallback has no archival
   *  value if the dynamic layer never loads. TypeScript enforces this at
   *  compile time -- omitting it fails the build rather than shipping a
   *  figure that goes blank without JS. */
  staticFallback: ReactNode;
  children: ReactNode;
}

// The inline trigger + live preview. It never holds specimen state itself
// -- `children` is expected to read from specimen-store via useSpecimen --
// this component only decides whether the static or hydrated view is
// showing, and whether inspection is currently active for this specimen.
export default function InteractiveFigure({
  descriptor,
  staticFallback,
  children,
}: InteractiveFigureProps) {
  const mounted = useHydrated();

  const activeSpecimenId = useInspectionStore((s) => s.activeSpecimenId);
  const presentation = useInspectionStore((s) => s.presentation);
  const isPinnedMobile = activeSpecimenId === descriptor.id && presentation === 'mobile';

  const triggerRef = useRef<HTMLButtonElement>(null);

  function open() {
    useInspectionStore.getState().enter(descriptor.id, triggerRef.current);
  }

  return (
    <figure
      style={{
        margin: '2.4em 0',
        ...(isPinnedMobile
          ? {
              position: 'fixed',
              top: 16,
              left: 16,
              right: 16,
              zIndex: 38,
              margin: 0,
              background: 'var(--paper)',
              boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
            }
          : {}),
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        onClick={open}
        aria-label={`Inspect specimen: ${descriptor.title}`}
        style={{
          display: 'block',
          width: '100%',
          padding: 0,
          border: '1px solid var(--paper-hairline)',
          background: 'var(--paper)',
          cursor: 'pointer',
        }}
      >
        {mounted ? children : staticFallback}
      </button>
      <figcaption
        className="mono"
        style={{
          fontSize: 11,
          letterSpacing: '0.08em',
          color: 'var(--ink-faint)',
          marginTop: 10,
        }}
      >
        {descriptor.title.toUpperCase()} — TAP TO INSPECT
      </figcaption>
    </figure>
  );
}
