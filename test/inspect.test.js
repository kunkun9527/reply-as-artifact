import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readPage, sourceTag } from '../src/page.js';

const cli = fileURLToPath(new URL('../bin/raa.js', import.meta.url));
function fixture(t) {
  const dir = mkdtempSync(join(tmpdir(), 'raa-inspect-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const home = join(dir, 'home');
  const run = (args, input = '') => spawnSync(process.execPath, [cli, ...args], {
    cwd: dir, input, encoding: 'utf8', timeout: 10_000,
    env: { ...process.env, RAA_HOME: home, RAA_NO_OPEN: '1', RAA_NO_UPDATE_CHECK: '1' },
  });
  const put = (name, text) => writeFileSync(join(dir, name), text);
  return { dir, home, put, run };
}

test('inspect lists only IDs and titles; extraction matches the panel that patch addresses', (t) => {
  const { dir, run } = fixture(t);
  const section = '## B Selected {span=2}\n\n' +
    '````markdown\n## This is not a panel\n```\n<sample> & literal\n````\n\n';
  const tail = '## Last panel\nOther body without its own line ending.';
  const draft = '# Page title\n\nDo not show this lead.\n\n' + section + tail;
  const built = run(['render', '-', '-o', 'page.html', '--style', 'off', '--no-open'], draft);
  assert.equal(built.status, 0, built.stderr);
  const file = join(dir, 'page.html');
  const before = readFileSync(file);
  const dirsBefore = readdirSync(dir);
  const listed = run(['inspect', 'page.html']);
  assert.equal(listed.status, 0, listed.stderr);
  assert.equal(listed.stdout, 'B  Selected\nA*  Last panel\n* automatic ID\n');
  assert.equal(listed.stderr, '');
  // Rendering can normalize source; use the persisted source bytes as the truth for extraction.
  const persisted = readPage(before.toString()).source;
  const selected = persisted.slice(persisted.indexOf('## B Selected'), persisted.indexOf('## Last panel'));
  assert.equal(selected, section);
  for (const query of ['B', 'Selected', 'B Selected', '## B Selected {span=2}']) {
    const r = run(['inspect', 'page.html', '--panel', query]);
    assert.equal(r.status, 0, r.stderr);
    assert.equal(r.stdout, selected);
    assert.equal(r.stderr, '');
  }
  const last = run(['inspect', 'page.html', '--panel', 'A']);
  assert.equal(last.status, 0, last.stderr);
  assert.equal(last.stdout, persisted.slice(persisted.indexOf('## Last panel')));
  assert.deepEqual(readFileSync(file), before);
  assert.deepEqual(readdirSync(dir), dirsBefore);
  const patched = run(['patch', 'page.html', '--panel', 'B', '-', '--no-open'], '## B Renamed\nChanged body.\n');
  assert.equal(patched.status, 0, patched.stderr);
  assert.equal(run(['inspect', 'page.html']).stdout, 'B  Renamed\nA*  Last panel\n* automatic ID\n');
  assert.equal(run(['inspect', 'page.html', '--panel', 'A']).stdout, last.stdout);
});

test('inspect preserves original newline conventions, a leading BOM, and embedded entities', (t) => {
  const { home, put, run } = fixture(t);
  const panel = '## A One\r\n\u2028 &lt; <example>\r~~~md\r\n## Not a panel\n~~~\r\n\r\n';
  const next = '## B Two\rNo final newline.';
  put('legacy.html', '<html><body>' + sourceTag('\uFEFF' + panel + next) + '</body></html>');
  const a = run(['inspect', 'legacy.html', '--panel', 'A']);
  assert.equal(a.status, 0, a.stderr);
  assert.equal(a.stdout, '\uFEFF' + panel);
  const b = run(['inspect', 'legacy.html', '--panel', 'B']);
  assert.equal(b.status, 0, b.stderr);
  assert.equal(b.stdout, next);
  assert.equal(existsSync(home), false, 'inspection did not initialize settings');
});

test('inspect rejects unreadable, malformed, missing, and ambiguous sources or queries', (t) => {
  const { home, put, run } = fixture(t);
  put('plain.html', '<!doctype html><p>Not a rendered page</p>');
  put('bad.html', '<html><body>' + sourceTag('## A One\n```md\nnever closed') + '</body></html>');
  put('ambig.html', '<html><body>' + sourceTag('## X Same\na\n## Y Same\nb\n') + '</body></html>');
  for (const [input, status, pattern] of [
    [['missing.html'], 2, /Cannot read the HTML/],
    [['plain.html'], 1, /no #raa-source/],
    [['bad.html'], 1, /L2.*not closed/],
    [['ambig.html', '--panel', 'Same'], 1, /more than one panel/],
    [['ambig.html', '--panel', 'no match'], 1, /No panel titled/],
    [['ambig.html', '--panel', ' '], 2, /Usage: raa inspect/],
    [['ambig.html', '--from', 'path'], 2, /Usage: raa inspect/],
    [['ambig.html', 'extra'], 2, /Usage: raa inspect/],
    [['-'], 2, /Usage: raa inspect/],
  ]) {
    const r = run(['inspect', ...input]);
    assert.equal(r.status, status, r.stderr);
    assert.match(r.stderr, pattern);
    assert.equal(r.stdout, '');
  }
  assert.equal(run(['inspect', 'ambig.html', '--panel', 'Y']).stdout, '## Y Same\nb\n');
  assert.equal(existsSync(home), false);
});

test('inspect bounds the outline without preventing selection of a later panel', (t) => {
  const { put, run } = fixture(t);
  const path = 'large.html';
  const long = 'X'.repeat(500);
  const source = `## A ${long}\x1b[31m\nbody\n` +
    Array.from({ length: 35 }, (_, i) => `## Section ${i + 2}${i === 0 ? '\x1b[31m' : ''}\nrow\n`).join('');
  put(path, '<html><body>' + sourceTag(source) + '</body></html>');
  const r = run(['inspect', path]);
  assert.equal(r.status, 0, r.stderr);
  assert.equal(r.stdout.split('\n').length, 35);
  assert.match(r.stdout, /^A  X{72}…\n/);
  assert.match(r.stdout, /… 4 more panels\n\* automatic ID\n$/);
  assert.doesNotMatch(r.stdout, /\x1b|body|Section 36/);
  assert.equal(run(['inspect', path, '--panel', 'P36']).stdout, '## Section 36\nrow\n');
});

test('inspect reads an intro-only draft and does not need the theme or video renderer', (t) => {
  const { home, put, run } = fixture(t);
  put('intro.html', '<html><body>' + sourceTag('# Intro only\nOpening text.\n') + '</body></html>');
  assert.equal(run(['inspect', 'intro.html']).stdout, 'No ## panels.\n');
  const scene = '## A Only scene\n> Captions.\n';
  put('video.html', '<html data-video><body>' + sourceTag('---\ntheme: an-uninstalled-theme\n---\n' + scene) + '</body></html>');
  const result = run(['inspect', 'video.html', '--panel', 'A']);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout, scene);
  assert.equal(existsSync(home), false);
});
