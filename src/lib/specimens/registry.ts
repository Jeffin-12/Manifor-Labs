import type { SpecimenDescriptor } from '../specimen-types';
import FocalBandInspector from '@/components/specimens/FocalBandInspector';

// Descriptors are stateless data, so a plain lookup table is sufficient --
// this is not a second store and holds no interaction state, only the
// fixed metadata + inspector-component pairing InspectionShell needs to
// resolve activeSpecimenId into something renderable.
export const focalBandDemoDescriptor: SpecimenDescriptor = {
  id: 'focal-band-demo-01',
  kind: 'signal-scan',
  title: 'Focal-Band Sample — Sector 04',
  metadata: {
    SOURCE: 'SYNTHETIC',
    RESOLUTION: '32ch',
  },
  inspector: FocalBandInspector,
};

const descriptors: Record<string, SpecimenDescriptor> = {
  [focalBandDemoDescriptor.id]: focalBandDemoDescriptor,
};

export function resolveDescriptor(specimenId: string): SpecimenDescriptor | null {
  return descriptors[specimenId] ?? null;
}
