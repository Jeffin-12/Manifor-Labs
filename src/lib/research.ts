import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import GithubSlugger from 'github-slugger';

const RESEARCH_DIR = path.join(process.cwd(), 'content', 'research');

export interface ResearchFrontmatter {
  title: string;
  subtitle: string;
  abstract: string;
  date: string;
  authors: string[];
  readingTime: string;
}

export interface ResearchMeta extends ResearchFrontmatter {
  slug: string;
}

export interface HeadingEntry {
  level: 2 | 3;
  text: string;
  slug: string;
}

export function getAllResearchSlugs(): string[] {
  if (!fs.existsSync(RESEARCH_DIR)) return [];
  return fs
    .readdirSync(RESEARCH_DIR)
    .filter((f) => f.endsWith('.mdx'))
    .map((f) => f.replace(/\.mdx$/, ''));
}

export function getResearchBySlug(slug: string): {
  frontmatter: ResearchFrontmatter;
  content: string;
} {
  const filePath = path.join(RESEARCH_DIR, `${slug}.mdx`);
  const raw = fs.readFileSync(filePath, 'utf-8');
  const { data, content } = matter(raw);
  return { frontmatter: data as ResearchFrontmatter, content };
}

export function getAllResearchMeta(): ResearchMeta[] {
  return getAllResearchSlugs().map((slug) => {
    const { frontmatter } = getResearchBySlug(slug);
    return { slug, ...frontmatter };
  });
}

// Extracted with the same slugger rehype-slug uses under the hood, in the
// same document order, so ids always match the rendered headings — no
// separate hand-rolled slugify to drift out of sync.
export function extractHeadings(content: string): HeadingEntry[] {
  const slugger = new GithubSlugger();
  const headings: HeadingEntry[] = [];
  const lines = content.split('\n');
  for (const line of lines) {
    const match = /^(#{2,3})\s+(.*)$/.exec(line.trim());
    if (!match) continue;
    const level = match[1].length as 2 | 3;
    const text = match[2].trim();
    headings.push({ level, text, slug: slugger.slug(text) });
  }
  return headings;
}
