import { create } from 'zustand';

// The instrument is a finite state machine, not a bag of independent
// booleans. Every visual system on the homepage (HUD, R3F volume, focal
// plane, GridOverlay's deliberate non-reaction) derives from `state` here —
// nothing else is allowed to hold its own "isScanning"/"isTransitioning"
// flag. Exactly one state is active at any instant.
export enum InstrumentState {
  STANDBY,
  ACQUIRING,
  TRACKING,
  TRANSITION_OUT,
  DORMANT,
  TRANSITION_IN,
}

// Durations the state machine and the R3F render loop both read, so the
// "when do I auto-advance" logic and the "how far through the transition
// am I" shader math can never drift apart.
export const ACQUIRE_MS = 32; // "approximately one frame" at 60fps-ish, not zero
export const SHUTDOWN_MS = 180; // abrupt power-down, not a cinematic fade
export const BOOT_MS = 280; // within the specified 200-350ms
export const DORMANT_POWER = 0.16; // sparse structural reconstruction, not off

interface InstrumentStore {
  state: InstrumentState;
  /** performance.now() timestamp of the last state change — the only
   *  "timer" in this system; transitions are computed from elapsed time
   *  against this each frame, not from setTimeout/setInterval. */
  stateEnteredAt: number;

  /** 0..1 across the full scrollable homepage document. */
  scrollProgress: number;
  scrollY: number;
  /** e.g. "00-INDEX", "01-EDITORIAL" — whichever ScanSection is in view. */
  section: string;

  setScroll: (progress: number, y: number) => void;
  setSection: (section: string) => void;

  /** ACQUIRING -> TRACKING, called by the render loop once the
   *  "approximately one frame" acquisition window has elapsed. */
  completeAcquire: () => void;
  /** TRACKING (or ACQUIRING/STANDBY, defensively) -> TRANSITION_OUT.
   *  Called once, from the ResearchCard that's about to navigate away. */
  enterDossier: () => void;
  /** TRANSITION_OUT -> DORMANT, called by the render loop once the
   *  shutdown window has elapsed. */
  completeShutdown: () => void;
  /** DORMANT -> TRANSITION_IN. Called on mount by the scene when it
   *  discovers the instrument was left DORMANT by a previous visit (i.e.
   *  the user is returning from a dossier), not on a fresh STANDBY load. */
  resume: () => void;
  /** TRANSITION_IN -> TRACKING, called once the boot sequence completes. */
  completeBoot: () => void;
}

function enter(state: InstrumentState) {
  return { state, stateEnteredAt: performance.now() };
}

export const useInstrumentStore = create<InstrumentStore>((set, get) => ({
  state: InstrumentState.STANDBY,
  stateEnteredAt: typeof performance !== 'undefined' ? performance.now() : 0,
  scrollProgress: 0,
  scrollY: 0,
  section: '00-INDEX',

  setScroll: (progress, y) => {
    const s = get();

    // The one irreversible STANDBY -> ACQUIRING trigger: the first scroll
    // gesture away from the very top of a fresh instrument.
    if (s.state === InstrumentState.STANDBY && progress > 0) {
      set({ ...enter(InstrumentState.ACQUIRING), scrollProgress: progress, scrollY: y });
      return;
    }

    const roundedPrev = Math.round(s.scrollProgress * 1000);
    const roundedNext = Math.round(progress * 1000);
    if (roundedPrev !== roundedNext || Math.round(s.scrollY) !== Math.round(y)) {
      set({ scrollProgress: progress, scrollY: y });
    }
  },

  setSection: (section) => {
    if (get().section !== section) set({ section });
  },

  completeAcquire: () => {
    if (get().state !== InstrumentState.ACQUIRING) return;
    set(enter(InstrumentState.TRACKING));
  },

  enterDossier: () => {
    const current = get().state;
    if (
      current !== InstrumentState.TRACKING &&
      current !== InstrumentState.ACQUIRING &&
      current !== InstrumentState.STANDBY
    ) {
      return;
    }
    set(enter(InstrumentState.TRANSITION_OUT));
  },

  completeShutdown: () => {
    if (get().state !== InstrumentState.TRANSITION_OUT) return;
    set(enter(InstrumentState.DORMANT));
  },

  resume: () => {
    if (get().state !== InstrumentState.DORMANT) return;
    set(enter(InstrumentState.TRANSITION_IN));
  },

  completeBoot: () => {
    if (get().state !== InstrumentState.TRANSITION_IN) return;
    set(enter(InstrumentState.TRACKING));
  },
}));
