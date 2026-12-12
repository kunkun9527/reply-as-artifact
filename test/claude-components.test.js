import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readPage } from '../src/page.js';

const bundle = fileURLToPath(new URL('../skills/reply-as-artifact/scripts/raa.mjs', import.meta.url));
const sample = fileURLToPath(new URL('../docs/fork/samples/all-components.md', import.meta.url));
function raa(home, ...args) {
  return execFileSync(process.execPath, [bundle, ...args], {
    env: { ...process.env, RAA_HOME: home, RAA_NO_OPEN: '1', RAA_NO_UPDATE_CHECK: '1' }, encoding: 'utf8',
  });
}

test('the bundled help covers all Claude-style draft extensions', () => {
  const home = mkdtempSync(join(tmpdir(), 'raa-claude-help-'));
  try {
    const list = raa(home, 'list');
    for (const name of ['claude', 'stats', 'task', 'tag', 'risk', 'fold', 'tabs', 'compare', 'review']) {
      assert.match(list, new RegExp(`^  ${name}\\s`, 'm'));
      if (name !== 'claude') assert.match(raa(home, 'help', name), new RegExp(`^${name} —`));
    }
    assert.match(raa(home, 'help', 'format'), /eyebrow: Research/);
  } finally {
    rmSync(home, { recursive: true, force: true });
  }
});

test('the all-components sample renders offline in Claude light, Claude dark and Blueprint', () => {
  const home = mkdtempSync(join(tmpdir(), 'raa-claude-sample-'));
  try {
    for (const [theme, mode] of [['claude', 'light'], ['claude', 'dark'], ['blueprint', 'light']]) {
      const path = join(home, `${theme}-${mode}.html`);
      const stdout = raa(home, 'render', sample, '--no-open', '--theme', theme, '--mode', mode, '-o', path);
      const html = readFileSync(path, 'utf8');
      assert.match(stdout, /stats×1 fold×2 tabs×2 compare×1 flow×1 review×1/);
      const page = readPage(html);
      assert.deepEqual([page.theme, page.mode], [theme, mode]);
      assert.equal(page.source.trim(), readFileSync(sample, 'utf8').trim());
      for (const match of [/class="raa-eyebrow"/, /class="raa-task-check"/, /class="raa-tag raa-tag--ok"/, /class="raa-risk raa-risk--high"/, /<details\b/, /role="tablist"/, /data-raa-review>/]) {
        assert.match(html, match);
      }
    }
  } finally {
    rmSync(home, { recursive: true, force: true });
  }
});
