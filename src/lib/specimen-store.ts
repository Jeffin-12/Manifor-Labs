import { create } from 'zustand';
import { DEFAULT_SPECIMEN_STATE, SpecimenState } from './specimen-types';

// Owns exactly one thing: specimens[id]. Nothing here knows about
// inspection UI, panels, sheets, or presentation -- a specimen's state
// exists whether or not anything is currently looking at it, and survives
// the inspection surface opening and closing any number of times.
interface SpecimenStoreShape {
  specimens: Record<string, SpecimenState>;
  updateSpecimen: (id: string, patch: Partial<SpecimenState>) => void;
}

export const useSpecimenStore = create<SpecimenStoreShape>((set) => ({
  specimens: {},
  updateSpecimen: (id, patch) =>
    set((state) => {
      const current = state.specimens[id] ?? DEFAULT_SPECIMEN_STATE;
      const next = { ...current, ...patch };
      return { specimens: { ...state.specimens, [id]: next } };
    }),
}));

// Lazy initialization means reading a specimen that has never been written
// to simply yields the defaults -- nothing needs to pre-seed the store per
// id. Components should call this with a narrow selector (e.g.
// `useSpecimen(id, (s) => s.threshold)`) rather than the whole state
// object, so a slider moving doesn't re-render every consumer of this
// specimen -- only the ones reading the field that changed.
export function useSpecimen<T>(id: string, selector: (state: SpecimenState) => T): T {
  return useSpecimenStore((store) => selector(store.specimens[id] ?? DEFAULT_SPECIMEN_STATE));
}

export function getSpecimen(id: string): SpecimenState {
  return useSpecimenStore.getState().specimens[id] ?? DEFAULT_SPECIMEN_STATE;
}

export function updateSpecimen(id: string, patch: Partial<SpecimenState>) {
  useSpecimenStore.getState().updateSpecimen(id, patch);
}
