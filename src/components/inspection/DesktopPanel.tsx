'use client';

import type { SpecimenDescriptor } from '@/lib/specimen-types';
import InspectionShellContent from './InspectionShellContent';
import { useInspectionStore } from '@/lib/inspection-store';

// Fixed to the right edge rather than reflowing the grid column the
// minimap occupies: the document must remain centered and untouched while
// this is open, and a fixed panel guarantees that by construction --
// nothing about the reading column's layout has to know inspection exists.
export default function DesktopPanel({ descriptor }: { descriptor: SpecimenDescriptor }) {
  const exit = useInspectionStore((s) => s.exit);

  return (
    <div
      role="complementary"
      aria-label={`Inspecting ${descriptor.title}`}
      style={{
        position: 'fixed',
        top: 0,
        right: 0,
        bottom: 0,
        width: 400,
        maxWidth: '32vw',
        background: 'var(--paper)',
        borderLeft: '1px solid var(--paper-hairline)',
        color: 'var(--ink)',
        zIndex: 40,
      }}
    >
      <InspectionShellContent descriptor={descriptor} onClose={exit} />
    </div>
  );
}
