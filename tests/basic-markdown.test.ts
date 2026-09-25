import { describe, expect, it } from 'vitest';
import { firstParagraph, renderBasicMarkdown } from '../src/domain/basic-markdown';

describe('renderBasicMarkdown', () => {
  it('returns empty string for empty input', () => {
    expect(renderBasicMarkdown(null)).toBe('');
    expect(renderBasicMarkdown('  \n\n ')).toBe('');
  });

  it('splits paragraphs on blank lines and keeps single line breaks', () => {
    expect(renderBasicMarkdown('Pirma\neilute\n\nAntra')).toBe('<p>Pirma<br>eilute</p>\n<p>Antra</p>');
  });

  it('escapes HTML', () => {
    expect(renderBasicMarkdown('<script>alert("x")</script>')).toBe(
      '<p>&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;</p>',
    );
  });

  it('renders bold, italic and headings', () => {
    expect(renderBasicMarkdown('**Svarbu** ir *kursyvas*')).toBe('<p><strong>Svarbu</strong> ir <em>kursyvas</em></p>');
    expect(renderBasicMarkdown('## Rezultatai')).toBe('<h2>Rezultatai</h2>');
    expect(renderBasicMarkdown('### Smulkiau')).toBe('<h3>Smulkiau</h3>');
  });

  it('renders bullet and numbered lists', () => {
    expect(renderBasicMarkdown('- vienas\n- du')).toBe('<ul><li>vienas</li><li>du</li></ul>');
    expect(renderBasicMarkdown('1. vienas\n2. du')).toBe('<ol><li>vienas</li><li>du</li></ol>');
  });

  it('links only safe URLs', () => {
    expect(renderBasicMarkdown('[Rezultatai](https://chess-results.com/x)')).toBe(
      '<p><a href="https://chess-results.com/x" rel="noopener">Rezultatai</a></p>',
    );
    expect(renderBasicMarkdown('[Vidinis](/varzybos)')).toBe('<p><a href="/varzybos">Vidinis</a></p>');
    expect(renderBasicMarkdown('[Blogas](javascript:alert(1))')).not.toContain('<a');
  });

  it('does not treat snake_case words as italic', () => {
    expect(renderBasicMarkdown('failas_pavadinimas_x')).toBe('<p>failas_pavadinimas_x</p>');
  });
});

describe('firstParagraph', () => {
  it('returns the first non-empty paragraph', () => {
    expect(firstParagraph('\n\nPirma dalis.\n\nAntra.')).toBe('Pirma dalis.');
    expect(firstParagraph(null)).toBe('');
  });
});
