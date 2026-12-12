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
  const dir = mkdtempSync(resolve(tmpdir(), 'raa-reading-'));
  try {
    const file = resolve(dir, 'draft.md');
    writeFileSync(file, page(body, template));
    const result = spawnSync(process.execPath, [resolve('bin/raa.js'), 'render', file, '-o', resolve(dir, 'out.html')], { encoding: 'utf8' });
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
  assert.match(html, /<details class="raa-fold" data-raa-present><summary><span>Refill<\/span><code class="raa-fold-where">src\/with spaces.js:8-12<\/code><\/summary>[\s\S]*?raa-callout[\s\S]*?Nested content\.[\s\S]*?<\/details>/);
  assert.match(html, /<details class="raa-fold" data-raa-present open><summary><span>Remainder<\/span><\/summary>[\s\S]*?Open text\.[\s\S]*?<\/details>[\s\S]*?<h3(?: [^>]*)?>Ordinary<\/h3>/);
  assert.equal(readPage(html).source, source);
  assert.match(html, /@media print\s*\{\s*\.raa-fold::details-content\s*\{\s*content-visibility: visible; height: auto;/);
  assert.match(html, /addEventListener\('beforeprint', open\)/);
  assert.match(html, /addEventListener\('raa:present', open\)/);
});

test('fold: neither styles nor runtime nor structural recognition in code, lists and raw blocks', () => {
  const { html, stats } = renderDoc(page('## Example\n\n    ### Indented {fold}\n\n\x60\x60\x60md\n### Fence {fold}\n\x60\x60\x60\n\n> ### Quoted {fold}\n\n<pre>\n### Raw {fold}\n</pre>'));
  assert.equal(stats.components.fold, undefined);
  assert.doesNotMatch(html, /<details class="raa-fold"|\.raa-fold::details-content|addEventListener\('beforeprint', open\)/);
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

const fence = (info, text) => ['```' + info, text, '```'].join('\n');

test('tabs: consecutive fences use title, source basename and language labels, with aria relationships', () => {
  const dir = mkdtempSync(resolve(tmpdir(), 'raa-reading-'));
  try {
    writeFileSync(resolve(dir, 'worker.js'), 'const fromDisk = true;');
    const blocks = [fence('js title="Main <entry>"', 'const a = 1;'), fence('js src=worker.js', ''), fence('sh', 'echo hi')];
    const source = page('## One panel\n\n' + blocks.join('\n\n') + '\n{tabs}\nA paragraph after the group.');
    const { html, stats } = renderDoc(source, {}, {}, { codeDir: dir });
    assert.equal(stats.components.tabs, 1);
    assert.match(html, /data-theme="blueprint"/);
    assert.match(html, /role="tablist" aria-label="One panel"/);
    for (const [index, name] of ['Main &lt;entry&gt;', 'worker.js', 'sh'].entries()) {
      assert.match(html, new RegExp(`id="raa-tabs-1-label-${index}" role="tab" aria-controls="raa-tabs-1-panel-${index}" aria-selected="${index === 0}" tabindex="${index === 0 ? 0 : -1}">${name}</button>`));
      assert.match(html, new RegExp(`id="raa-tabs-1-panel-${index}" role="tabpanel" aria-labelledby="raa-tabs-1-label-${index}" tabindex="0"><h3 class="raa-tab-heading">${name}</h3>`));
    }
    assert.match(html, /fromDisk/);
    // A header title that only repeats the tab label is hidden; the untitled sh block has nothing to hide.
    assert.deepEqual([...html.matchAll(/<span class="raa-code-title raa-code-title--tab">([^<]*)<\/span>/g)].map((m) => m[1]), ['Main &lt;entry&gt;', 'worker.js']);
    assert.match(html, /\.raa-tab-panel \.raa-code-title--tab \{ visibility: hidden; \}/);
    assert.match(html, /<\/section><\/div>\n<div class="raa-md"><p>A paragraph after/);
    assert.equal(readPage(html).source, source);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('tabs: consecutive marked headings group rich content and may contain code tabs, while a plain heading ends the group', () => {
  const group = [
    '## Panel', '### Read {tab}', 'First tab.',
    fence('callout', 'Nested content.'),
    '### Run {tab}', fence('js', 'start()'), fence('sh', 'raa help'), '{tabs}',
    '### Outside', 'Out of tabs.',
  ].join('\n\n');
  const { html, stats } = renderDoc(page(group));
  assert.equal(stats.components.tabs, 2, 'one outer and one nested group');
  assert.match(html, /<h3 class="raa-tab-heading">Read<\/h3>[\s\S]*?<p>First tab.<\/p>[\s\S]*?Nested content\./);
  assert.match(html, /<h3 class="raa-tab-heading">Run<\/h3><div class="raa-tabs"/);
  assert.match(html, /<\/section><\/div>\n<div class="raa-md"><h3(?: [^>]*)?>Outside<\/h3>/);
  assert.match(html, /@media print\s*\{\s*\.raa-tabs--active > \.raa-tablist \{ display: none; \}/);
  assert.match(html, /\[data-raa-exporting\] \.raa-tabs--active > \.raa-tab-panel > \.raa-tab-heading \{ display: block; \}/);
});

test('tabs: CLI reports bad marker placement, fence count, malformed headings, and singleton group', () => {
  const many = Array.from({ length: 7 }, (_, i) => fence('js', String(i))).join('\n');
  const result = cliError(['## Panel', '{tabs}', fence('js', 'one'), '{tabs}', many, '{tabs}', '### Single {tab}', 'Only one.', '### Plain', '### {tab}', '### Option {tab open}', '{tabs wrong}'].join('\n'));
  for (const line of [9, 13, 35, 36, 39, 40, 41]) assert.match(result, new RegExp(`✗ L${line} .*tabs`));
  assert.equal(result.match(/Correct example:/g)?.length, 7);
  assert.match(result, /### Overview \{tab\}/);
  assert.match(result, /\{tabs\}/);
});

test('tabs: fences, raw blocks, and quoted markers do not install tabs runtime', () => {
  const { html, stats } = renderDoc(page('## Panel\n\n' + fence('md', '### Literal {tab}\n{tabs}') + '\n\n> {tabs}\n\n<pre>\n### Raw {tab}\n{tabs}\n</pre>'));
  assert.equal(stats.components.tabs, undefined);
  assert.doesNotMatch(html, /role="tablist"|\.raa-tablist|raa-tab-reveal/);
});
