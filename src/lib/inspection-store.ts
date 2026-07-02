import { create } from 'zustand';

export type Presentation = 'desktop' | 'mobile';

// Owns exactly the inspection surface's own lifecycle: which specimen is
// under examination, how it's presented, and who had focus before
// inspection began. It never touches specimens[id] -- moving a slider is
// specimen-store's business, not this store's -- and it never touches the
// homepage instrument (instrument-store owns STANDBY/TRACKING/etc
// entirely independently; this store doesn't know that machine exists).
interface InspectionStoreShape {
  activeSpecimenId: string | null;
  presentation: Presentation;
  panelOpen: boolean;
  /** Element to return focus to when inspection exits -- captured at the
   *  moment of entry so closing the surface never strands keyboard focus. */
  triggerEl: HTMLElement | null;

  setPresentation: (presentation: Presentation) => void;
  enter: (specimenId: string, triggerEl?: HTMLElement | null) => void;
  exit: () => void;
}

export const useInspectionStore = create<InspectionStoreShape>((set, get) => ({
  activeSpecimenId: null,
  presentation: 'desktop',
  panelOpen: false,
  triggerEl: null,

  setPresentation: (presentation) => {
    if (get().presentation !== presentation) set({ presentation });
  },

  enter: (specimenId, triggerEl = null) => {
    set({ activeSpecimenId: specimenId, panelOpen: true, triggerEl });
  },

  exit: () => {
    const { triggerEl } = get();
    set({ activeSpecimenId: null, panelOpen: false, triggerEl: null });
    triggerEl?.focus();
  },
}));
