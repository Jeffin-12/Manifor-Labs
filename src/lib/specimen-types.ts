import type { ComponentType } from 'react';

// The generic interaction state any inspectable specimen can carry. Not
// every specimen kind uses every field -- a given inspector only reads and
// writes the subset relevant to it -- but one shape keeps specimen-store
// itself free of per-kind branching.
export interface SpecimenState {
  slice: number;
  threshold: number;
  visibleLayers: string[];
  hoveredPixel?: { x: number; y: number };
  selectedObject?: string;
}

export const DEFAULT_SPECIMEN_STATE: SpecimenState = {
  slice: 0,
  threshold: 0.5,
  visibleLayers: [],
  hoveredPixel: undefined,
  selectedObject: undefined,
};

// Stateless by construction: a descriptor is metadata plus a reference to
// the component that knows how to inspect this kind of specimen. It never
// carries slice/threshold/etc itself -- that lives only in specimen-store,
// keyed by id.
export interface SpecimenDescriptor {
  id: string;
  kind: string;
  title: string;
  metadata: Record<string, string>;
  inspector: ComponentType<{ specimenId: string }>;
}
