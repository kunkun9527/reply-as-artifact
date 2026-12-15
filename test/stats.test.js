import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { renderDoc } from '../src/render.js';

const draft = (body, theme = 'blueprint', args = '') =>
  ['---', 'title: Release', 'style: off', `theme: ${theme}`, '---', '## Metrics', '```stats' + args, body, '```'].join('\n');

test('stats cards render with theme tokens, emphasis, color overrides and safe value text', () => {
  const source = draft('14 | PRs | +3\n*255ms | **Latency** | ↓2 {ok}\n1 | Incidents | +2 {err}\n<value> | Metric | ±0\n4 | Builds | steady {warn}\n5 | Tests');
  const { html, stats } = renderDoc(source);
  assert.match(html, /data-theme="blueprint"/);
  assert.match(html, /class="raa-stats"/);
  assert.match(html, /raa-stat-note--ok">\+3</);
  assert.match(html, /raa-stat--highlight"><dt class="raa-stat-label"><strong>Latency<\/strong><\/dt><dd class="raa-stat-value">255ms<\/dd><dd class="raa-stat-note raa-stat-note--ok">↓2</);
  assert.match(html, /raa-stat-note--err">\+2</);
  assert.match(html, /raa-stat-value">&lt;value&gt;</);
  assert.match(html, /raa-stat-note">±0</);
  assert.match(html, /raa-stat-note--warn">steady</);
  assert.equal(stats.components.stats, 1);
  assert.equal((html.match(/class="raa-stat-value"/g) ?? []).length, 6);
});

test('stats automatically colors both kinds of directional delta', () => {
  const { html } = renderDoc(draft('1 | One | ↑ gain\n2 | Two | - miss\n3 | Three | − decline\n4 | Four | ↓ loss'));
  assert.match(html, /raa-stat-note--ok">↑ gain</);
  for (const note of ['- miss', '− decline', '↓ loss']) assert.ok(html.includes(`raa-stat-note--err">${note}</`));
});

test('stats CLI reports the source and a correct example for each bad row', () => {
  const broken = draft('a |\n\n2 | B | rising {blue}\n3 | C | D | E\n4 | D | {ok}\n5 | E |\n6 | F', 'blueprint', ' bad');
  const dir = mkdtempSync(join(tmpdir(), 'raa-stats-'));
  try {
    const run = (source) => spawnSync(process.execPath, ['bin/raa.js', 'render', '-', '--no-open', '--out', join(dir, 'page.html')], { input: source, encoding: 'utf8', env: { ...process.env, RAA_HOME: dir, RAA_NO_UPDATE_CHECK: '1' } });
    const { stderr, status } = run(broken);
    assert.notEqual(status, 0);
    for (const line of [7, 8, 10, 11, 12, 13]) assert.match(stderr, new RegExp(`✗ L${line} \\[stats\\]`));
    assert.equal((stderr.match(/Correct example:/g) ?? []).length, 6);
    assert.match(run(draft('')).stderr, /✗ L7 \[stats\][^]*Correct example:/);
    const over = run(draft(Array.from({ length: 7 }, (_, i) => `${i} | Metric`).join('\n')));
    assert.match(over.stderr, /✗ L14 \[stats\][^]*Correct example:/);
    const ok = run(draft('1 | Valid'));
    assert.equal(ok.status, 0, ok.stderr);
    assert.match(readFileSync(join(dir, 'page.html'), 'utf8'), /class="raa-stat-value">1</);
    const help = execFileSync(process.execPath, ['bin/raa.js', 'help', 'stats'], { encoding: 'utf8' });
    assert.match(help, /Write 1–6 cards/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
