import ScanSection from '../ScanSection';
import { DecryptText } from '../DecryptText';
import { RevealFade } from '../RevealFade';

export default function Editorial() {
  return (
    <ScanSection id="01-EDITORIAL">
      <div
        style={{
          minHeight: '100svh',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: '0 clamp(24px, 6vw, 96px)',
        }}
      >
        <div
          className="mono"
          style={{
            fontSize: 12,
            letterSpacing: '0.16em',
            color: 'var(--fg-faint)',
            marginBottom: 24,
          }}
        >
          MANIFOR LABS — RESEARCH LAB
        </div>

        <h1
          style={{
            fontWeight: 600,
            fontSize: 'clamp(38px, 6.6vw, 96px)',
            lineHeight: 1.08,
            letterSpacing: '-0.03em',
            maxWidth: '17ch',
            color: 'var(--fg)',
          }}
        >
          <DecryptText text={'We measure what we build.\nThen we explain what we measured.'} duration={1.6} />
        </h1>

        <RevealFade delay={0.4}>
          <p
            style={{
              marginTop: 32,
              maxWidth: '46ch',
              fontSize: 'clamp(15px, 1.4vw, 19px)',
              lineHeight: 1.6,
              color: 'var(--fg-dim)',
            }}
          >
            Most claims made about an AI system are made before that system
            is adequately understood. Manifor Labs runs the controlled
            measurement that has to happen first — comparing recorded
            behavior against a stated specification, not against
            expectation. A result here is not accepted until an independent
            team can reach it again, from the same data, by the same method.
          </p>
        </RevealFade>

        <RevealFade delay={0.7}>
          <div
            className="mono"
            style={{
              marginTop: 56,
              fontSize: 11,
              letterSpacing: '0.16em',
              color: 'var(--fg-faint)',
            }}
          >
            SCROLL TO BEGIN SCAN
          </div>
        </RevealFade>
      </div>
    </ScanSection>
  );
}
