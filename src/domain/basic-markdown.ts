/**
 * Renders admin-entered plain text with basic Markdown (paragraphs, headings, lists, bold, italic, links)
 * to HTML. Everything is escaped first, so the output is safe to inject with set:html.
 */

const ESCAPES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

export function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (c) => ESCAPES[c]);
}

const SAFE_URL = /^(https?:\/\/|mailto:|\/(?!\/))/i;

function inline(escaped: string): string {
  return escaped
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (whole, label: string, url: string) => {
      if (!SAFE_URL.test(url)) return whole;
      const external = /^https?:\/\//i.test(url);
      return `<a href="${url}"${external ? ' rel="noopener"' : ''}>${label}</a>`;
    })
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^\w*])\*(?!\s)(.+?)\*(?!\w)/g, '$1<em>$2</em>')
    .replace(/(^|[^\w])_(?!\s)(.+?)_(?!\w)/g, '$1<em>$2</em>');
}

const BULLET = /^\s*[-*]\s+/;
const NUMBERED = /^\s*\d+[.)]\s+/;

function block(raw: string): string {
  const lines = raw.split('\n').map((l) => l.trimEnd());
  const heading = /^(#{1,3})\s+(.*)$/.exec(lines[0]);
  if (heading && lines.length === 1) {
    const level = heading[1].length === 3 ? 3 : 2;
    return `<h${level}>${inline(escapeHtml(heading[2]))}</h${level}>`;
  }
  if (lines.every((l) => BULLET.test(l))) {
    return `<ul>${lines.map((l) => `<li>${inline(escapeHtml(l.replace(BULLET, '')))}</li>`).join('')}</ul>`;
  }
  if (lines.every((l) => NUMBERED.test(l))) {
    return `<ol>${lines.map((l) => `<li>${inline(escapeHtml(l.replace(NUMBERED, '')))}</li>`).join('')}</ol>`;
  }
  return `<p>${lines.map((l) => inline(escapeHtml(l))).join('<br>')}</p>`;
}

export function renderBasicMarkdown(text: string | null | undefined): string {
  if (!text) return '';
  return text
    .replace(/\r\n?/g, '\n')
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .filter(Boolean)
    .map(block)
    .join('\n');
}

/** First paragraph as plain text, for teasers. */
export function firstParagraph(text: string | null | undefined): string {
  if (!text) return '';
  return text.replace(/\r\n?/g, '\n').split(/\n\s*\n/).map((b) => b.trim()).find(Boolean) ?? '';
}
