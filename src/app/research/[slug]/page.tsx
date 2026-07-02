import { notFound } from 'next/navigation';
import { MDXRemote } from 'next-mdx-remote/rsc';
import rehypeSlug from 'rehype-slug';
import { Link } from 'next-view-transitions';
import {
  getAllResearchSlugs,
  getResearchBySlug,
  extractHeadings,
} from '@/lib/research';
import Minimap from '@/components/Minimap';
import InspectionRoot from '@/components/inspection/InspectionRoot';
import FocalBandDemo from '@/components/specimens/FocalBandDemo';

export function generateStaticParams() {
  return getAllResearchSlugs().map((slug) => ({ slug }));
}

const mdxComponents = {
  FocalBandDemo,
  h2: (props: React.ComponentProps<'h2'>) => (
    <h2
      style={{
        fontSize: 26,
        fontWeight: 600,
        letterSpacing: '-0.01em',
        marginTop: '2.4em',
        marginBottom: '0.75em',
        color: 'var(--ink)',
      }}
      {...props}
    />
  ),
  h3: (props: React.ComponentProps<'h3'>) => (
    <h3
      style={{
        fontSize: 20,
        fontWeight: 600,
        marginTop: '2em',
        marginBottom: '0.6em',
        color: 'var(--ink)',
      }}
      {...props}
    />
  ),
  p: (props: React.ComponentProps<'p'>) => (
    <p style={{ marginBottom: '1.55em' }} {...props} />
  ),
};

export default async function ResearchPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  let data;
  try {
    data = getResearchBySlug(slug);
  } catch {
    notFound();
  }
  const { frontmatter, content } = data!;
  const headings = extractHeadings(content);

  return (
    <div
      style={{
        background: 'var(--paper)',
        color: 'var(--ink)',
        minHeight: '100vh',
      }}
    >
      <style>{`
        .research-body { font-family: var(--font-serif); font-size: 19px; line-height: 1.72; }
        .research-grid {
          display: grid;
          /* ch here must resolve against the article's own font, not the
             inherited sans-serif -- otherwise it measures the wrong glyph
             and the target character count silently drifts. */
          font-family: var(--font-serif);
          font-size: 19px;
          grid-template-columns: minmax(0, 72ch) 200px;
          gap: 72px;
        }
        @media (max-width: 900px) {
          .research-grid { grid-template-columns: minmax(0, 1fr); }
          .research-minimap { display: none; }
        }
      `}</style>

      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '8vh clamp(24px, 6vw, 96px) 20vh' }}>
        <Link
          href="/"
          className="mono"
          style={{
            fontSize: 12,
            letterSpacing: '0.1em',
            color: 'var(--ink-faint)',
          }}
        >
          ← MANIFOR LABS
        </Link>

        <header style={{ marginTop: '6vh', marginBottom: '8vh' }}>
          <div
            // The reading-room half of the shared-element morph.
            style={{ viewTransitionName: `dossier-wrapper-${slug}` } as React.CSSProperties}
          >
            <div
              className="mono"
              style={{
                fontSize: 12,
                letterSpacing: '0.12em',
                color: 'var(--ink-faint)',
                marginBottom: 20,
                display: 'flex',
                gap: 20,
                flexWrap: 'wrap',
              }}
            >
              <span>{frontmatter.date}</span>
              <span>{frontmatter.readingTime} READ</span>
              <span>{frontmatter.authors.join(', ').toUpperCase()}</span>
            </div>

            <h1
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: 'clamp(32px, 4.4vw, 52px)',
                fontWeight: 600,
                lineHeight: 1.12,
                letterSpacing: '-0.01em',
                maxWidth: '18ch',
                marginBottom: 16,
              }}
            >
              {frontmatter.title}
            </h1>

            <p
              style={{
                fontFamily: 'var(--font-serif)',
                fontStyle: 'italic',
                fontSize: 20,
                color: 'var(--ink-dim)',
                maxWidth: '42ch',
              }}
            >
              {frontmatter.subtitle}
            </p>
          </div>

          <p
            className="research-body"
            style={{
              marginTop: 40,
              maxWidth: '68ch',
              color: 'var(--ink-dim)',
              borderLeft: '2px solid var(--paper-hairline)',
              paddingLeft: 24,
            }}
          >
            {frontmatter.abstract}
          </p>
        </header>

        <div className="research-grid">
          <article className="research-body">
            <MDXRemote
              source={content}
              options={{ mdxOptions: { rehypePlugins: [rehypeSlug] } }}
              components={mdxComponents}
            />
          </article>
          <div className="research-minimap">
            <Minimap headings={headings} />
          </div>
        </div>
      </div>
      <InspectionRoot />
    </div>
  );
}
