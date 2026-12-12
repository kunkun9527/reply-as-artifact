import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));

test('the package publishes only raa, and the installed skill ships only raa.mjs', () => {
  const pkg = JSON.parse(readFileSync(join(root, 'package.json')));
  const lock = JSON.parse(readFileSync(join(root, 'package-lock.json')));
  assert.equal(pkg.name, 'reply-as-artifact');
  assert.deepEqual(pkg.bin, { raa: 'bin/raa.js' });
  assert.deepEqual(lock.packages[''].bin, pkg.bin);
  assert.deepEqual(readdirSync(join(root, 'bin')), ['raa.js']);
  assert.deepEqual(readdirSync(join(root, 'skills'), { withFileTypes: true }).filter(entry => entry.isDirectory()).map(entry => entry.name), ['reply-as-artifact']);
  const skill = join(root, 'skills', pkg.name);
  assert.deepEqual(readdirSync(join(skill, 'scripts')), ['raa.mjs']);
  assert.match(readFileSync(join(skill, 'SKILL.md'), 'utf8'), /^name: reply-as-artifact$/m);
});

test('both raa entry points use the same help and write pages under RAA_HOME', () => {
  const home = mkdtempSync(join(tmpdir(), 'raa-entry-test-'));
  try {
    const options = { cwd: home, env: { ...process.env, RAA_HOME: home, RAA_NO_UPDATE_CHECK: '1' }, encoding: 'utf8' };
    for (const name of ['bin/raa.js', 'skills/reply-as-artifact/scripts/raa.mjs']) {
      const run = (args, input) => execFileSync(process.execPath, [join(root, name), ...args], { ...options, input });
      assert.match(run(['--help']), /^\s*raa video /m);
      assert.match(run(['render', '-', '--no-open'], '# CLI brand\n\n## A Check\nThe output is a standalone page.\n'), /^✓ /m);
    }
    const pages = readdirSync(join(home, 'pages'));
    assert.equal(pages.length, 2);
    for (const file of pages) {
      const path = join(home, 'pages', file);
      assert.ok(existsSync(path));
      assert.match(readFileSync(path, 'utf8'), /id="raa-source"/);
    }
  } finally {
    rmSync(home, { recursive: true, force: true });
  }
});
