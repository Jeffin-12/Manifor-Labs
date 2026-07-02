import ScanSection from '../ScanSection';
import { DecryptText } from '../DecryptText';
import { RevealFade } from '../RevealFade';

export default function Simulation() {
  return (
    <ScanSection id="03-SIMULATION">
      <div
        style={{
          minHeight: '160svh',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-start',
          alignItems: 'center',
          textAlign: 'center',
          paddingTop: '18vh',
        }}
      >
        <div
          className="mono"
          style={{
            fontSize: 12,
            letterSpacing: '0.16em',
            color: 'var(--fg-faint)',
            marginBottom: 20,
          }}
        >
          03 — SIMULATION
        </div>

        <h2
          style={{
            fontWeight: 600,
            fontSize: 'clamp(26px, 3.6vw, 48px)',
            lineHeight: 1.2,
            letterSpacing: '-0.02em',
            maxWidth: '20ch',
            color: 'var(--fg)',
          }}
        >
          <DecryptText text={'This is what resolution\nlooks like.'} />
        </h2>

        <RevealFade delay={0.25}>
          <p
            style={{
              marginTop: 20,
              maxWidth: '38ch',
              fontSize: 'clamp(14px, 1.2vw, 17px)',
              lineHeight: 1.6,
              color: 'var(--fg-dim)',
            }}
          >
            The same model, on the same task, under different sampling
            conditions returns different performance estimates. That
            variance is not noise to be averaged away — it is information
            about the measurement itself.
          </p>
        </RevealFade>
      </div>
    </ScanSection>
  );
}
