import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderDoc } from '../src/render.js';
import { readPage } from '../src/page.js';
import { colorCode } from '../src/code-syntax.js';

test('Claude: eyebrow is optional, escaped, appears above the title and stays in patch source', () => {
  const source = '---\ntitle: Report\neyebrow: Research · <api>\n---\nLead.\n## Details\nBody.';
  const { html } = renderDoc(source);
  assert.match(html, /<p class="raa-eyebrow">Research · &lt;api&gt;<\/p><h1>Report<\/h1>/);
  assert.doesNotMatch(html, /<b>eyebrow<\/b>/);
  assert.equal(readPage(html).source, source);
  assert.doesNotMatch(renderDoc('## Details\nBody.').html, /<p class="raa-eyebrow">/);
});

test('Claude: code styles do not introduce executable markup or alter unknown languages', () => {
  const [line, continued, end] = colorCode([
    'const fn = call(42, "<tag>"); /* comment',
    '// lexical comment',
    '*/ return fn;',
  ], 'ts');
  assert.match(line, /^<i data-raa-syntax="keyword">const<\/i> fn = <i data-raa-syntax="function">call<\/i>\(<i data-raa-syntax="number">42<\/i>, <i data-raa-syntax="string">&quot;&lt;tag&gt;&quot;<\/i>/);
  assert.match(line, /<i data-raa-syntax="comment">\/\* comment<\/i>$/);
  assert.equal(continued, '<i data-raa-syntax="comment">// lexical comment</i>');
  assert.match(end, /^<i data-raa-syntax="comment">\*\/<\/i> <i data-raa-syntax="keyword">return<\/i>/);
  assert.deepEqual(colorCode(['const <tag>'], 'unknown'), ['const &lt;tag&gt;']);
});

test('Claude: its sheet and doc styles are scoped, and transitions are never applied during print or export', () => {
  const { html } = renderDoc('## Next\nText.');
  assert.match(html, /html\[data-theme="claude"\] \.raa-sheet \{ max-width: 1180px; padding-block-start: 56px; \}/);
  assert.match(html, /html\[data-theme="claude"\] \.raa-doc:not\(\[data-ex\]\) \.raa-panel \{\s*border: 0;/);
  assert.match(html, /@media screen and \(prefers-reduced-motion: no-preference\) \{\s+html\[data-theme="claude"\]:not\(\[data-raa-exporting\]\) :is\([^}]+transition:/);
});
