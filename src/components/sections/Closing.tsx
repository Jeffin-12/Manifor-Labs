export default function Closing() {
  return (
    <footer
      style={{
        position: 'relative',
        padding: '48px clamp(24px, 6vw, 96px)',
        borderTop: '1px solid var(--hairline)',
        display: 'flex',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: 12,
      }}
    >
      <span className="mono" style={{ fontSize: 11, color: 'var(--fg-faint)' }}>
        MANIFOR LABS © {new Date().getFullYear()}
      </span>
      <a href="mailto:hello@manifor.com" className="mono" style={{ fontSize: 11, color: 'var(--fg-dim)' }}>
        hello@manifor.com
      </a>
    </footer>
  );
}
