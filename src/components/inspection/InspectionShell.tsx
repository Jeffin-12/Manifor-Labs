'use client';

import { useInspectionStore } from '@/lib/inspection-store';
import type { SpecimenDescriptor } from '@/lib/specimen-types';
import DesktopPanel from './DesktopPanel';
import MobileSheet from './MobileSheet';

// The one reusable shell. It renders nothing until a specimen is active,
// and once one is, it owns which presentation frame (fixed desktop panel
// or mobile sheet) hosts the shared content -- callers never choose
// between DesktopPanel and MobileSheet themselves.
export default function InspectionShell({
  resolveDescriptor,
}: {
  resolveDescriptor: (specimenId: string) => SpecimenDescriptor | null;
}) {
  const activeSpecimenId = useInspectionStore((s) => s.activeSpecimenId);
  const panelOpen = useInspectionStore((s) => s.panelOpen);
  const presentation = useInspectionStore((s) => s.presentation);

  if (!activeSpecimenId || !panelOpen) return null;

  const descriptor = resolveDescriptor(activeSpecimenId);
  if (!descriptor) return null;

  return presentation === 'desktop' ? (
    <DesktopPanel descriptor={descriptor} />
  ) : (
    <MobileSheet descriptor={descriptor} />
  );
}
