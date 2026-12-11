import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { renderDoc } from '../src/render.js';
import { readPage } from '../src/page.js';

const page = (body, template = 'doc') => `---\nstyle: off\ntheme: blueprint\ntemplate: ${template}\n---\n# Reading\n\n${body}\n`;
const cliError = (body, template) => {
  const dir = mkdtempSync(resolve(tmpdir(), 'am-reading-'));
  try {
    const file = resolve(dir, 'draft.md');
    writeFileSync(file, page(body, template));
    const result = spawnSync(process.execPath, [resolve('bin/am.js'), 'render', file, '-o', resolve(dir, 'out.html')], { encoding: 'utf8' });
    assert.notEqual(result.status, 0, result.stdout);
    return result.stderr;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
};

test('fold: title, location, native default state, components and subsection boundaries in blueprint', () => {
  const source = page('## Example\n\nIntro text.\n\n### Refill {fold where="src/with spaces.js:8-12"}\n\n\x60\x60\x60callout\nNested content.\n\x60\x60\x60\n\n### Remainder {fold open}\n\nOpen text.\n\n### Ordinary\n\nOutside the fold.\n\n## Separate\n\nAnother panel.');
  const { html, stats } = renderDoc(source);
  assert.equal(stats.components.fold, 2);
  assert.match(html, /data-theme="blueprint"/);
  assert.match(html, /<details class="am-fold" data-am-present><summary><span>Refill<\/span><code class="am-fold-where">src\/with spaces.js:8-12<\/code><\/summary>[\s\S]*?am-callout[\s\S]*?Nested content\.[\s\S]*?<\/details>/);
  assert.match(html, /<details class="am-fold" data-am-present open><summary><span>Remainder<\/span><\/summary>[\s\S]*?Open text\.[\s\S]*?<\/details>[\s\S]*?<h3(?: [^>]*)?>Ordinary<\/h3>/);
  assert.equal(readPage(html).source, source);
  assert.match(html, /@media print\s*\{\s*\.am-fold::details-content\s*\{\s*content-visibility: visible; height: auto;/);
  assert.match(html, /addEventListener\('beforeprint', open\)/);
  assert.match(html, /addEventListener\('am:present', open\)/);
});

test('fold: neither styles nor runtime nor structural recognition in code, lists and raw blocks', () => {
  const { html, stats } = renderDoc(page('## Example\n\n    ### Indented {fold}\n\n\x60\x60\x60md\n### Fence {fold}\n\x60\x60\x60\n\n> ### Quoted {fold}\n\n<pre>\n### Raw {fold}\n</pre>'));
  assert.equal(stats.components.fold, undefined);
  assert.doesNotMatch(html, /<details class="am-fold"|\.am-fold::details-content|addEventListener\('beforeprint', open\)/);
});

test('fold: CLI reports every malformed heading and a correct example at its source line', () => {
  const result = cliError('## Example\n### A {fold closed}\n### B {fold where=}\n### C {fold open open}\n### D {fold where=x where=y}\n### {fold}\n### F {fold');
  for (const line of [9, 10, 11, 12, 13, 14]) assert.match(result, new RegExp(`✗ L${line} .*fold`));
  assert.equal(result.match(/Correct example:/g)?.length, 6);
  assert.match(result, /### Implementation \{fold where="src\/app.js:8-12"\}/);
});

test('fold: reports intro and explorer placements; plain explorer headings stay untouched', () => {
  const intro = cliError('### Intro {fold}\n\n## Example\n\nBody.');
  assert.match(intro, /✗ L8 .*fold belongs under a ## panel heading/);
  assert.match(intro, /Correct example:/);
  const explorer = cliError('## Example\n### Step {fold}', 'explorer');
  assert.match(explorer, /✗ L9 .*fold is not available in explorer/);
  assert.match(explorer, /Correct example:/);
});
