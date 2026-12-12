import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import { readEmbeddedCode } from '../src/code.js';
import { renderDoc } from '../src/render.js';

const cli = fileURLToPath(new URL('../skills/reply-as-artifact/scripts/raa.mjs', import.meta.url));
const head = '---\nlang: en\nstyle: off\ntheme: blueprint\n---\n';
const draft = (body) => `${head}## A Code {meta="Work in progress"}\n${body}\n`;
const fence = (info, text = '') => `\`\`\`${info}\n${text ? `${text}\n` : ''}\`\`\``;
const JS = fence('js start=12 hl=13', 'const a = 1;\nconst b = 2;\nconst c = 3;');
const DIFF = fence('diff file=lib/session.ts hl=12', '@@ -6,2 +12,3 @@\n-old();\n+updated();\n+recheck();\n untouched();');

test('review: blueprint highlights the whole range, anchors the note once and preserves author metadata', () => {
  const { html, stats } = renderDoc(draft(`${JS}\n\n${fence('review', '12 blocking: Ensure x < y.\n13-14 nit: Name both values.\n13 nice: Reuses a helper.\n14 question: What is the caller?')}`));
  assert.match(html, /data-theme="blueprint"/);
  assert.match(html, /raa-panel-meta">Work in progress · 1 blocking · 1 nit · 1 nice · 1 question<\/span>/);
  assert.match(html, /data-review-tone="blocking"><span class="raa-ln" data-n="12">[^]*?Ensure x &lt; y\./);
  assert.match(html, /data-review-tone="nit"><span class="raa-ln raa-ln--hl" data-n="13">/);
  assert.match(html, /data-review-tone="question"><span class="raa-ln" data-n="14">/);
  assert.equal([...html.matchAll(/Name both values\./g)].length, 2, 'one anchor plus the embedded original');
  assert.match(html, /@media \(max-width: 700px\), print \{\s*\.raa-review-row \{ display: block/);
  assert.doesNotMatch(html.match(/<script>([^]*?)<\/script>/)?.[1] ?? '', /raa-review/);
  assert.deepEqual(stats.components, { review: 1 });
});

test('review: a diff uses new-side line numbers and composes with hl= and word marks', () => {
  const { html } = renderDoc(draft(`${DIFF}\n${fence('review', '12 blocking: Check the update.\n13-14 nice: Keep both lines.')}`));
  assert.match(html, /class="raa-codeblock raa-codeblock--diff" data-raa-review/);
  assert.match(html, /data-review-tone="blocking"><span class="raa-ln raa-ln--add raa-ln--hl" data-n="12">/);
  assert.match(html, /<span class="raa-review-row"><span class="raa-ln raa-ln--del" data-o="6">/);
  assert.match(html, /raa-code-stat-add">\+2<\/span> <span class="raa-code-stat-del">−1<\/span>/);
});

test('review: multiple code pairs remain local and steps can still link a reviewed line', () => {
  const code = fence('js', 'save();');
  const note = fence('review', '1 nice: Good to call.');
  const withSteps = `${code}\n${note}\n${fence('steps', 'Save 1: Saves it.')}`;
  const markers = renderDoc(draft(`${withSteps}\n## B Other\n${JS}\n${fence('review', '12 question: Why here?')}`)).html;
  assert.match(markers, /raa-ln[^>]*data-(?:link|step)/);
  assert.match(markers, /raa-panel-meta">Work in progress · 1 nice<\/span>/);
  assert.match(markers, /raa-panel-meta">1 question<\/span>/);
  assert.equal([...markers.matchAll(/data-raa-review>/g)].length, 2);
  assert.doesNotMatch(renderDoc(draft('No review')).html, /\.raa-review-row/);
});

test('review: src code stays embedded code, not note text, and raa patch retains it after the file moves', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'raa-review-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const input = join(dir, 'sample.js');
  const output = join(dir, 'review.html');
  writeFileSync(input, 'let x = 0;\nlet y = 1;\nreturn x + y;\n');
  const body = `${fence('js src=sample.js lines=2-3')}\n${fence('review', '3 question: Explain y.')}`;
  const run = (args, source) => spawnSync(process.execPath, [cli, ...args], {
    cwd: dir, input: source, encoding: 'utf8', env: { ...process.env, RAA_HOME: dir, RAA_NO_OPEN: '1', RAA_NO_UPDATE_CHECK: '1' },
  });
  const good = run(['render', '-', '-o', output], draft(body));
  assert.equal(good.status, 0, good.stderr);
  const original = readFileSync(output, 'utf8');
  assert.deepEqual(readEmbeddedCode(original).get('sample.js#2-3'), ['let y = 1;', 'return x + y;']);
  rmSync(input);
  const patched = run(['patch', output, '--panel', 'A'], `## A Code\n${body}\n`);
  assert.equal(patched.status, 0, patched.stderr);
  const page = readFileSync(output, 'utf8');
  assert.match(page, /raa-review-label">question <bdi>3<\/bdi>/);
  assert.deepEqual(readEmbeddedCode(page), readEmbeddedCode(original));
});

test('review: bundled CLI reports all malformed rows and range errors with their own draft lines and examples', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'raa-review-errors-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const out = join(dir, 'review.html');
  const input = draft(`${JS}\n${fence('review configured', 'Line one\n12 loud: Wrong tone\n13 nice:\n14-13 nit: Reversed\n0 blocking: Zero\n9007199254740992 nice: Unsafe number\n1-14 nice: Beyond range')}`);
  const r = spawnSync(process.execPath, [cli, 'render', '-', '-o', out], {
    cwd: dir, input, encoding: 'utf8', env: { ...process.env, RAA_HOME: dir, RAA_NO_OPEN: '1', RAA_NO_UPDATE_CHECK: '1' },
  });
  assert.equal(r.status, 1, r.stderr);
  for (const [line, problem] of [
    [12, 'does not take options'], [13, 'write line or start-end'], [14, 'unknown severity'], [15, 'write a note after the colon'],
    [16, 'use positive line numbers'], [17, 'use positive line numbers'], [18, 'use positive line numbers'], [19, 'not all numbered'],
  ]) assert.match(r.stderr, new RegExp(`✗ L${line} .*review: .*?${problem}`));
  assert.equal([...r.stderr.matchAll(/Correct example:/g)].length, 8);
});

for (const [name, input, line, problem] of [
  ['separated by prose', draft(`${JS}\nDiscuss this.\n${fence('review', '12 nice: Clear.')}`), 13, 'put it immediately after'],
  ['not in the same panel', draft(`${JS}\n## B Other\n${fence('review', '12 nice: Clear.')}`), 13, 'put it immediately after'],
  ['in the lead', `${head}${fence('review', '12 nice: Clear.')}`, 6, 'belongs in a panel'],
  ['no notes', draft(`${JS}\n${fence('review')}`), 12, 'write at least one note'],
  ['old-side line', draft(`${DIFF}\n${fence('review', '6 nice: Unavailable.')}`), 15, 'not all numbered'],
  ['unnumbered diff', draft(`${fence('diff', '+a();')}\n${fence('review', '1 nice: Unavailable.')}`), 11, 'not all numbered'],
  ['gap between hunks', draft(`${fence('diff', '@@ -0,0 +1 @@\n+a();\n@@ -0,0 +3 @@\n+c();')}\n${fence('review', '1-3 nice: Gap.')}`), 14, 'not all numbered'],
  ['ambiguous diff number', draft(`${fence('diff', '@@ -0,0 +1 @@\n+a();\n@@ -0,0 +1 @@\n+b();')}\n${fence('review', '1 nit: Which one?')}`), 14, 'are ambiguous'],
]) {
  test(`review: rejects ${name} with a draft line and correct example`, () => {
    assert.throws(() => renderDoc(input), (err) => err.line === line && err.message.includes(problem) && err.example.includes('\`\`\`review'));
  });
}
