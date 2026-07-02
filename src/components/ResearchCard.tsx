'use client';

import { Link } from 'next-view-transitions';
import type { ResearchMeta } from '@/lib/research';
import { useInstrumentStore } from '@/lib/instrument-store';

function truncate(text: string, max: number) {
  if (text.length <= max) return text;
  return text.slice(0, max).replace(/\s+\S*$/, '') + '…';
}

export default function ResearchCard({ meta, index }: { meta: ResearchMeta; index: string }) {
  return (
    <Link
      href={`/research/${meta.slug}`}
      onClick={() => useInstrumentStore.getState().enterDossier()}
      style={{
        display: 'block',
        border: '1px solid var(--hairline)',
        padding: '24px 26px',
        color: 'inherit',
      }}
    >
      <div
        // The homepage half of the shared-element morph: the paper's
        // header on /research/[slug] carries the same name, so the browser
        // animates this exact box into that exact header.
        style={{ viewTransitionName: `dossier-wrapper-${meta.slug}` } as React.CSSProperties}
      >
        <div
          className="mono"
          style={{
            fontSize: 11,
            letterSpacing: '0.12em',
            color: 'var(--fg-faint)',
            marginBottom: 14,
            display: 'flex',
            justifyContent: 'space-between',
          }}
        >
          <span>DOSSIER — {index}</span>
          <span>{meta.date}</span>
        </div>

        <h3
          className="mono"
          style={{
            fontSize: 16,
            fontWeight: 500,
            letterSpacing: '-0.01em',
            color: 'var(--fg)',
            marginBottom: 10,
            lineHeight: 1.4,
          }}
        >
          {meta.title}
        </h3>

        <p
          style={{
            fontSize: 14,
            lineHeight: 1.6,
            color: 'var(--fg-dim)',
            marginBottom: 18,
          }}
        >
          {truncate(meta.abstract, 168)}
        </p>

        <div
          className="mono"
          style={{
            fontSize: 11,
            letterSpacing: '0.1em',
            color: 'var(--fg-faint)',
            display: 'flex',
            justifyContent: 'space-between',
          }}
        >
          <span>{meta.authors.join(', ').toUpperCase()}</span>
          <span>{meta.readingTime} READ →</span>
        </div>
      </div>
    </Link>
  );
}
