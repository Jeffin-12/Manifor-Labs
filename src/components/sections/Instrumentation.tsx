import ScanSection from '../ScanSection';
import { DecryptText } from '../DecryptText';
import { RevealFade } from '../RevealFade';
import TelemetryPanelGrid from '../TelemetryPanelGrid';
import ResearchCard from '../ResearchCard';
import { getAllResearchMeta } from '@/lib/research';

export default async function Instrumentation() {
  const dossiers = getAllResearchMeta();

  return (
    <ScanSection id="02-INSTRUMENTATION">
      <div
        style={{
          minHeight: '100svh',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          gap: 64,
          padding: '14vh clamp(24px, 6vw, 96px)',
        }}
      >
        <div>
          <div
            className="mono"
            style={{
              fontSize: 12,
              letterSpacing: '0.16em',
              color: 'var(--fg-faint)',
              marginBottom: 20,
            }}
          >
            02 — INSTRUMENTATION
          </div>

          <h2
            style={{
              fontWeight: 600,
              fontSize: 'clamp(28px, 4.2vw, 58px)',
              lineHeight: 1.15,
              letterSpacing: '-0.02em',
              maxWidth: '20ch',
              color: 'var(--fg)',
            }}
          >
            <DecryptText text="Every claim is a measurement." />
          </h2>

          <RevealFade delay={0.2}>
            <p
              style={{
                marginTop: 20,
                maxWidth: '52ch',
                fontSize: 'clamp(15px, 1.3vw, 18px)',
                lineHeight: 1.65,
                color: 'var(--fg-dim)',
              }}
            >
              Measurement means running a system under controlled
              conditions, recording what it does, and reporting the delta
              against a stated specification — not observing that it
              performed well. A result an independent team reproduces
              under the same conditions carries a different status than
              one that has not been reproduced; a result that fails to
              confirm a hypothesis is recorded anyway, as a boundary of
              what is currently understood. The instruments that produce
              these numbers are versioned and documented to the same
              standard as the systems they evaluate. Skipped, this is
              where calibration error rises under distribution shift and
              confidence stops tracking accuracy on tail subpopulations.
              The panel below reads directly off the render behind this
              page.
            </p>
          </RevealFade>
        </div>

        <RevealFade delay={0.35}>
          <TelemetryPanelGrid />
        </RevealFade>

        {dossiers.length > 0 && (
          <div>
            <div
              className="mono"
              style={{
                fontSize: 11,
                letterSpacing: '0.14em',
                color: 'var(--fg-faint)',
                marginBottom: 18,
              }}
            >
              01 — RESEARCH
            </div>
            <RevealFade delay={0.15}>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                  gap: 20,
                }}
              >
                {dossiers.map((meta, i) => (
                  <ResearchCard key={meta.slug} meta={meta} index={String(i + 1).padStart(3, '0')} />
                ))}
              </div>
            </RevealFade>
          </div>
        )}
      </div>
    </ScanSection>
  );
}
