'use client';

import { useSyncExternalStore } from 'react';

const subscribe = () => () => {};

// The canonical way to answer "has this component hydrated on the
// client yet" without the setState-in-effect cascading-render cost: the
// server snapshot is always false, the client snapshot is always true,
// and the value can never change again after mount, so there is nothing
// to subscribe to.
export function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
