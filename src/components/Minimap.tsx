'use client';

import { useEffect, useRef, useState } from 'react';
import type { HeadingEntry } from '@/lib/research';
import { useInspectionStore } from '@/lib/inspection-store';

export default function Minimap({ headings }: { headings: HeadingEntry[] }) {
  const [activeSlug, setActiveSlug] = useState<string | null>(headings[0]?.slug ?? null);
  const rafRef = useRef<number | null>(null);
  // Mode Absolute: the margin is either reading furniture or the
  // inspection surface, never both. On mobile the sheet is a separate
  // fixed overlay regardless, but on desktop they'd otherwise occupy the
  // same visual territory.
  const inspecting = useInspectionStore(
    (s) => s.activeSpecimenId !== null && s.presentation === 'desktop',
  );

  useEffect(() => {
    const elements = headings
      .map((h) => document.getElementById(h.slug))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    // Classic scrollspy: the active heading is whichever one most recently
    // crossed the reference line, found by direct geometry rather than by
    // catching a transient IntersectionObserver crossing event. A narrow
    // observation band can skip headings entirely on a fast flick or an
    // instant jump (verified this failing before switching approaches) —
    // recomputing from current positions on every tick is immune to that.
    const REFERENCE_LINE = 220;

    function recompute() {
      // If there isn't enough trailing content for the last heading to
      // ever reach the reference line, scrolling to the bottom of the
      // document should still activate it.
      const atBottom =
        window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      if (atBottom) {
        setActiveSlug(elements[elements.length - 1].id);
        return;
      }

      let current = elements[0].id;
      for (const el of elements) {
        if (el.getBoundingClientRect().top <= REFERENCE_LINE) {
          current = el.id;
        } else {
          break;
        }
      }
      setActiveSlug(current);
    }

    function onScroll() {
      if (rafRef.current !== null) return;
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = null;
        recompute();
      });
    }

    recompute();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [headings]);

  if (headings.length === 0 || inspecting) return null;

  return (
    <nav
      aria-label="Table of contents"
      className="mono"
      style={{
        position: 'sticky',
        top: '14vh',
        alignSelf: 'start',
        fontSize: 12,
        letterSpacing: '0.04em',
        lineHeight: 1.9,
      }}
    >
      <div
        style={{
          fontSize: 10,
          letterSpacing: '0.14em',
          color: 'var(--ink-faint)',
          marginBottom: 14,
        }}
      >
        CONTENTS
      </div>
      <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
        {headings.map((h) => {
          const active = h.slug === activeSlug;
          return (
            <li
              key={h.slug}
              style={{
                paddingLeft: h.level === 3 ? 14 : 0,
              }}
            >
              <a
                href={`#${h.slug}`}
                style={{
                  display: 'block',
                  color: active ? 'var(--accent-on-paper)' : 'var(--ink-faint)',
                  transition: 'color 0.2s ease',
                }}
              >
                {active ? `[ ${h.text} ]` : h.text}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
