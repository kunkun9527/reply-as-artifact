import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { findChrome, openPage } from '../src/chrome.js';
import { readPage } from '../src/page.js';
import { renderDoc } from '../src/render.js';
import { parseVideo } from '../src/video/script.js';

const base = '---\ntitle: Example\ntemplate: doc\nstyle: off\n';
const body = (html) => html.slice(html.indexOf('<main'), html.indexOf('</main>'));
const sections = (html) => [...body(html).matchAll(/<section[^>]+ id="panel-([A-Z0-9]+)"[^>]*>/g)].map((m) => m[0]);

test('review pairs neighboring code and observations without moving or copying content', () => {
  const fixture = [
    '## A Context\n\nStart here.',
    '## B Candidate\n\n```js\nconst delay = 300;\n```',
    '## C Findings\n\nCheck the jitter.',
    '## D Diagram\n\n```flow\nClient -> Worker\n```',
    '## E Scope\n\nKeep the retry bounded.',
    '## F Inline\n\n```js\nconst retries = 3;\n```\n```review\n1 nit: Add a retry metric.\n```',
    '## G Follow-up\n\nLook at the retry counters.',
  ].join('\n\n');
  const draft = base + 'layout: review\n---\n' + fixture;
  const { html, stats } = renderDoc(draft);
  const tags = sections(html);
  assert.match(html, /<main class="raa-doc" data-layout="review">/);
  assert.equal(readPage(html).template, 'doc');
  assert.equal(readPage(html).source, draft);
  assert.match(tags[1], /data-review-side="code"/);
  assert.match(tags[2], /data-review-side="notes"/);
  assert.ok(tags.filter((tag) => tag.includes('data-review-side')).length === 2);
  assert.deepEqual(tags.map((tag) => tag.match(/panel-([A-Z])/)[1]), ['A', 'B', 'C', 'D', 'E', 'F', 'G']);
  assert.match(body(html), /data-raa-review/);
  assert.equal((body(html).match(/Check the jitter\./g) ?? []).length, 1);

  const bare = renderDoc(draft.replace('## C Findings', '## C Findings {bare}')).html;
  assert.ok(sections(bare).every((tag) => !tag.includes('data-review-side')));

  const plain = renderDoc(base + '---\n' + fixture);
  assert.deepEqual(stats, plain.stats);
  assert.doesNotMatch(plain.html, /data-layout="review"|data-review-side|data-report-focus/);
});

test('report spotlights only the first metrics and the main chart in the real draft, preserving source', () => {
  const path = new URL('../examples/workflows/warehouse-rollout.md', import.meta.url);
  const draft = readFileSync(path, 'utf8');
  const focused = draft.replace('template: doc', 'template: doc\nlayout: report');
  const original = renderDoc(draft, {}, {}, { baseDir: fileURLToPath(new URL('.', path)) });
  const report = renderDoc(focused, {}, {}, { baseDir: fileURLToPath(new URL('.', path)) });
  assert.equal(readPage(report.html).source, focused);
  assert.deepEqual(report.stats, original.stats);
  assert.match(report.html, /<main class="raa-doc" data-layout="report">/);
  assert.deepEqual(sections(report.html).map((tag) => tag.match(/data-report-focus="([^"]+)"/)?.[1]), ['metrics', 'chart', undefined, undefined, undefined, undefined]);
  // Presentation attributes are the only main markup difference, so words and outline anchors remain identical.
  assert.equal(body(report.html).replace(/ data-(?:layout|report-focus)="[^"]+"/g, ''), body(original.html));
});

test('both report emphasis roles may apply to one panel; later matching panels remain plain', () => {
  const stats = '\n```stats\n7 | Jobs\n```\n';
  const chart = '\n```chart bar\n     | Jobs\nJune | 7\n```\n';
  const { html } = renderDoc(base + 'layout: report\n---\n' + '## A First\n' + stats + chart + '## B Next\n' + stats + chart);
  assert.match(sections(html)[0], /data-report-focus="metrics chart"/);
  assert.doesNotMatch(sections(html)[1], /data-report-focus/);
});

test('a preset opts in to doc automatically, accepts an otherwise empty page, and rejects incompatible choices', () => {
  const minimal = '---\nlayout: report\n---\nOnly the intro.\n';
  const { html, meta } = renderDoc(minimal);
  assert.match(html, /<main class="raa-doc" data-layout="report">/);
  assert.equal(meta.template, 'doc');
  assert.equal(sections(html).length, 0);
  assert.throws(() => renderDoc(minimal.replace('report', 'unexpected')), { line: 2, message: /Invalid layout.*review \| report/ });
  for (const template of ['sheet', 'explorer', 'video']) {
    assert.throws(() => renderDoc(minimal.replace('layout: report', `layout: report\ntemplate: ${template}`)), { line: 2, message: /need template: doc/ });
  }
  assert.throws(() => parseVideo(minimal), { line: 2, message: /document pages; use raa render/ });
  assert.throws(() => renderDoc(minimal, { template: 'sheet' }), { line: 2, message: /need template: doc/ });
});

const browserSkip = process.env.RAA_E2E !== '1' ? 'set RAA_E2E=1 to test the rendered layouts in Chrome'
  : !findChrome() ? 'no Chrome found (set RAA_CHROME)' : typeof WebSocket === 'undefined' ? 'needs Node 22 (built-in WebSocket)' : false;

test('review uses two columns on wide screens and preserves reading order on mobile and in print', { skip: browserSkip, timeout: 60000 }, async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'raa-layout-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const draft = base + 'layout: review\n---\n## A Context\n\nRead the candidate.\n\n## B Candidate\n\n```js\nconst delay = 300;\n```\n\n## C Findings\n\nCheck the jitter.\n';
  const file = join(dir, 'review.html');
  writeFileSync(file, renderDoc(draft).html);
  const browser = await openPage(pathToFileURL(file).href, { width: 1280, height: 850 });
  try {
    const boxes = () => browser.evaluate(`(() => {
      const code = document.querySelector('#panel-B').getBoundingClientRect();
      const notes = document.querySelector('#panel-C').getBoundingClientRect();
      return { sameRow: Math.abs(code.top - notes.top) < 1, sideBySide: notes.left >= code.right, stacked: notes.top >= code.bottom,
        overflow: document.documentElement.scrollWidth > innerWidth + 1 };
    })()`);
    assert.deepEqual(await boxes(), { sameRow: true, sideBySide: true, stacked: false, overflow: false });
    await browser.page('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: false });
    assert.deepEqual(await boxes(), { sameRow: false, sideBySide: false, stacked: true, overflow: false });
    await browser.page('Emulation.setDeviceMetricsOverride', { width: 1280, height: 850, deviceScaleFactor: 1, mobile: false });
    await browser.page('Emulation.setEmulatedMedia', { media: 'print' });
    assert.deepEqual(await boxes(), { sameRow: false, sideBySide: false, stacked: true, overflow: false });
  } finally {
    await browser.close();
  }
});
