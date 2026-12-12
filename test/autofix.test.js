import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { readPage } from '../src/page.js';
import { renderDoc } from '../src/render.js';
import { autofixPageDraft } from '../src/autofix.js';

const raa = fileURLToPath(new URL('../skills/reply-as-artifact/scripts/raa.mjs', import.meta.url));
const lines = (...body) => body.join('\n');
const invoke = (dir, args, input) => spawnSync(process.execPath, [raa, ...args], {
  cwd: dir, input, encoding: 'utf8', env: { ...process.env, RAA_HOME: dir, RAA_NO_UPDATE_CHECK: '1', RAA_NO_OPEN: '1' },
});

test('raa render corrects numbers and plain STE prose, logs each source line, and embeds the corrected draft', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'raa-autofix-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const draft = lines('---', 'title: Measurements', 'style: strict', '---', '## A Figures', 'Utilize the cache, then utilise the queue.',
    '```chart bar unit=ms', '| typical | peak', 'Label 1,000 | 1,234.5 | -2,000', '```',
    '```limits', 'Requests 2,000 | 1,500 / max 2,000 | calls | Note 3,000', '```',
    '```stats', '*3,000 | Calls 4,000 | +1,000 since Monday', '```', '');
  writeFileSync(join(dir, 'draft.md'), draft);
  const report = invoke(dir, ['render', 'draft.md', '--no-open', '-o', 'page.html']);
  assert.equal(report.status, 0, report.stderr);
  assert.deepEqual(report.stdout.split('\n').filter((line) => line.startsWith('fixed:')), [
    'fixed: L6 Utilize → Use', 'fixed: L6 utilise → use',
    'fixed: L9 1,234.5 → 1234.5', 'fixed: L9 -2,000 → -2000',
    'fixed: L12 1,500 → 1500', 'fixed: L12 2,000 → 2000', 'fixed: L15 3,000 → 3000',
  ]);
  assert.match(report.stdout, /STE ✓ 0 warnings/);
  assert.equal(readFileSync(join(dir, 'draft.md'), 'utf8'), draft);
  const corrected = readPage(readFileSync(join(dir, 'page.html'), 'utf8')).source;
  assert.equal(corrected, draft.replace('Utilize the cache, then utilise', 'Use the cache, then use')
    .replace('1,234.5 | -2,000', '1234.5 | -2000').replace('1,500 / max 2,000', '1500 / max 2000').replace('*3,000', '*3000'));
  const rerender = invoke(dir, ['render', '-', '--no-open', '-o', 'again.html'], corrected);
  assert.equal(rerender.status, 0, rerender.stderr);
  assert.doesNotMatch(rerender.stdout, /^fixed:/m);
});

test('raa patch corrects Chinese prose and grouped values in the replacement only', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'raa-autofix-patch-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const legacy = lines('---', 'title: 计划', 'lang: zh-CN', '---', '## A 缓存', '改造请求。', '## B 连接', '我们对连接进行优化。');
  writeFileSync(join(dir, 'page.html'), renderDoc(legacy).html);
  // Another panel has a fixable phrase from an older page; patch must not touch it.
  const patch = invoke(dir, ['patch', 'page.html', '--panel', '缓存', '-'], lines('我们对缓存进行优化。', '```chart line', '请求 | 1,200', '```'));
  assert.equal(patch.status, 0, patch.stderr);
  assert.equal(patch.stdout.match(/^fixed: L\d+ 进行优化 → 优化$/gm)?.length, 1);
  assert.match(patch.stdout, /^fixed: L\d+ 1,200 → 1200$/m);
  assert.match(readPage(readFileSync(join(dir, 'page.html'), 'utf8')).source, /我们对缓存优化。[\s\S]*请求 \| 1200[\s\S]*我们对连接进行优化。/);
});

test('valid chart series names, notes, STE opt-out, code, quotes, paths, math, and literal markup stay unchanged', () => {
  const source = lines('\uFEFF# Utilize the valve', '', '## A Figures', '```chart bar', '| 1,234 | Plan', 'Names | 15 | 40', '```',
    '```stats', '12,34 | A displayed label | 1,234', '```', '', 'Use `utilize` here.',
    '', '> Utilize the valve.', '', '"Utilize the valve."', '', '[Utilize the valve](guide.html)',
    '', 'Open docs/utilize.txt here.', '', '$$', 'utilize', '$$', '',
    '    utilize(foo)', '', '<!--', 'Utilize the valve.', '-->', '',
    '<details>', 'Utilize the valve.', '</details>', '');
  assert.deepEqual(autofixPageDraft(source), { source, fixes: [] });
  const optOut = lines('---', 'style: off', '---', '# Title', 'Utilize the valve.');
  assert.deepEqual(autofixPageDraft(optOut), { source: optOut, fixes: [] });
  const french = lines('---', 'lang: fr', '---', '## A Valve', 'Utilize the valve.');
  assert.deepEqual(autofixPageDraft(french), { source: french, fixes: [] });
  const crlf = '\uFEFF# Measurements\r\n\r\nUtilize the cache.\r\n';
  assert.equal(autofixPageDraft(crlf).source, crlf.replace('Utilize', 'Use'));
});

test('ambiguous numeric values and contextual STE warnings still give the original diagnostic', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'raa-autofix-reject-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const bad = invoke(dir, ['render', '-'], lines('# Chart', '## A Bars', '```chart bar', '| Count', 'Users | 12,34', '```'));
  assert.notEqual(bad.status, 0);
  assert.match(bad.stderr, /L5.*12,34/);
  assert.match(bad.stderr, /Correct example/);
  assert.doesNotMatch(bad.stdout, /^fixed:/m);
  const warn = invoke(dir, ['render', '-'], lines('# Process', '## A Steps', 'We should commence the tests.'));
  assert.equal(warn.status, 0, warn.stderr);
  assert.match(warn.stdout, /not recommended: "commence"/);
  assert.doesNotMatch(warn.stdout, /^fixed:/m);
  const help = invoke(dir, ['help', 'format']);
  assert.equal(help.status, 0, help.stderr);
  assert.match(help.stdout, /Automatic corrections[\s\S]*chart[\s\S]*limits[\s\S]*stats[\s\S]*fixed:/);
});
