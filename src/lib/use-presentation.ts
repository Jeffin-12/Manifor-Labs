'use client';

import { useEffect } from 'react';
import { useInspectionStore } from './inspection-store';

const DESKTOP_QUERY = '(min-width: 900px)';

// Keeps inspection-store's presentation field in sync with actual viewport
// width. Call once per page that hosts inspectable specimens -- the store
// itself has no way to observe the viewport on its own.
export function usePresentationSync() {
  useEffect(() => {
    const mql = window.matchMedia(DESKTOP_QUERY);
    const update = () =>
      useInspectionStore.getState().setPresentation(mql.matches ? 'desktop' : 'mobile');
    update();
    mql.addEventListener('change', update);
    return () => mql.removeEventListener('change', update);
  }, []);
}
