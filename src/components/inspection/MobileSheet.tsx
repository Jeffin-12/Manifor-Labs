'use client';

import { useEffect, useRef, useState } from 'react';
import type { SpecimenDescriptor } from '@/lib/specimen-types';
import InspectionShellContent from './InspectionShellContent';
import { useInspectionStore } from '@/lib/inspection-store';

const DISMISS_THRESHOLD = 120; // px of drag before a release counts as a dismiss
const SNAP_MS = 180; // quick, linear settle -- explicitly not a spring

export default function MobileSheet({ descriptor }: { descriptor: SpecimenDescriptor }) {
  const [dragY, setDragY] = useState(0);
  const [dragging, setDragging] = useState(false);
  const dragStartY = useRef(0);

  // Scroll lock (position:fixed on the body, not overflow:hidden alone --
  // fixing only the body still leaves <html> as the scrolling element in
  // standards mode, which a wheel event can move independently of the
  // fixed body; overflow:hidden on the root closes that gap) and a pushed
  // history entry so the physical back button closes the sheet instead of
  // leaving the page. Both are undone in this effect's cleanup, which
  // fires on unmount regardless of *how* the sheet closes -- tap-outside,
  // drag, or back button all funnel through the same restoration path.
  useEffect(() => {
    const scrollY = window.scrollY;
    const root = document.documentElement.style;
    const body = document.body.style;
    const previousRootOverflow = root.overflow;
    const previousBodyHeight = body.height;
    root.overflow = 'hidden';
    body.position = 'fixed';
    body.top = `-${scrollY}px`;
    body.left = '0';
    body.right = '0';
    // globals.css sets `height: 100%` on body for the ordinary (static)
    // layout case. For a position:fixed element, a percentage height
    // resolves against the viewport, not the content -- so without this
    // override, body gets clamped to exactly one viewport tall and its
    // actual (much taller) content renders entirely off-screen above the
    // clamped box, while the canvas paints solid black behind it (the
    // body-background-becomes-canvas-background quirk). `auto` lets body
    // size to its real content again, the way the lock technique requires.
    body.height = 'auto';

    // Pushed with a hash, not a bare pathname-only entry: next-view-
    // transitions listens globally for popstate and unconditionally starts
    // a native view transition on every one, resolving it only when its
    // own pathname/hash tracking sees a change. A same-URL pushState never
    // triggers that resolution, so the transition it starts hangs until
    // the browser's own timeout. Popping a hash fragment fires a real
    // hashchange alongside the popstate, which its existing (unmodified)
    // resolution path picks up -- this works with that library instead of
    // fighting it.
    //
    // Guarded on history.state rather than pushed unconditionally: this
    // effect must be safe to run twice in a row with no cleanup catching
    // it in between (React's dev-mode double-invoke does exactly that),
    // and there is no way to "unpush" a specific history entry in the
    // cleanup -- so instead the push itself is idempotent. Without this
    // guard, a double-invoke pushes two #inspect entries, and a single
    // history.back() on close only pops one, landing back on the other
    // #inspect entry instead of the real underlying URL.
    if ((history.state as { inspecting?: boolean } | null)?.inspecting !== true) {
      history.pushState({ inspecting: true }, '', '#inspect');
    }
    const onPopState = () => useInspectionStore.getState().exit();
    window.addEventListener('popstate', onPopState);

    return () => {
      root.overflow = previousRootOverflow;
      body.height = previousBodyHeight;
      body.position = '';
      body.top = '';
      body.left = '';
      body.right = '';
      window.scrollTo(0, scrollY);
      window.removeEventListener('popstate', onPopState);
    };
  }, []);

  function close() {
    // Goes through history.back() (which fires the popstate handler above)
    // rather than calling exit() directly, so the pushed entry from
    // opening is always consumed exactly once -- the store and the
    // browser's history stack never disagree about whether a sheet is open.
    history.back();
  }

  function onHandlePointerDown(e: React.PointerEvent) {
    dragStartY.current = e.clientY;
    setDragging(true);
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  }

  function onHandlePointerMove(e: React.PointerEvent) {
    if (!dragging) return;
    setDragY(Math.max(0, e.clientY - dragStartY.current));
  }

  function onHandlePointerUp() {
    if (!dragging) return;
    setDragging(false);
    if (dragY > DISMISS_THRESHOLD) {
      close();
    } else {
      setDragY(0); // settles back with a fixed, brief linear transition -- no bounce
    }
  }

  return (
    <>
      {/* Invisible hit-target, not a dimmed backdrop: the document stays
          exactly as bright as it was, this only exists to catch outside taps. */}
      <button
        type="button"
        aria-label="Close inspection"
        onClick={close}
        style={{
          position: 'fixed',
          inset: 0,
          bottom: '48vh',
          background: 'transparent',
          border: 'none',
          padding: 0,
          zIndex: 39,
        }}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Inspecting ${descriptor.title}`}
        style={{
          position: 'fixed',
          left: 0,
          right: 0,
          bottom: 0,
          height: '52vh',
          background: 'var(--paper)',
          borderTop: '1px solid var(--paper-hairline)',
          color: 'var(--ink)',
          zIndex: 40,
          display: 'flex',
          flexDirection: 'column',
          transform: `translateY(${dragY}px)`,
          transition: dragging ? 'none' : `transform ${SNAP_MS}ms linear`,
        }}
      >
        <div
          onPointerDown={onHandlePointerDown}
          onPointerMove={onHandlePointerMove}
          onPointerUp={onHandlePointerUp}
          onPointerCancel={onHandlePointerUp}
          style={{
            padding: '12px 0 8px',
            display: 'flex',
            justifyContent: 'center',
            touchAction: 'none',
            cursor: 'grab',
          }}
        >
          <div style={{ width: 36, height: 3, background: 'var(--paper-hairline)' }} />
        </div>
        <div style={{ flex: 1, minHeight: 0 }}>
          <InspectionShellContent descriptor={descriptor} onClose={close} />
        </div>
      </div>
    </>
  );
}
