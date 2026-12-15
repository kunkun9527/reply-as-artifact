import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const CLI = fileURLToPath(new URL('../bin/raa.js', import.meta.url));
const syntax = JSON.parse(readFileSync(new URL('../scripts/component-syntax.json', import.meta.url), 'utf8'));
function run(args) {
  const cwd = mkdtempSync(join(tmpdir(), 'raa-brief-'));
  try {
    const r = spawnSync(process.execPath, [CLI, ...args], {
      cwd, env: { ...process.env, RAA_HOME: cwd }, encoding: 'utf8',
    });
    assert.ifError(r.error);
    return r;
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
}

test('CLI brief help prints only canonical requested rows in order, without repeats', () => {
  const r = run(['help', 'brief', 'stats', 'risk', 'chart', 'table-options', 'task', 'stats']);
  assert.equal(r.status, 0, r.stderr);
  assert.equal(r.stderr, '');
  assert.deepEqual(r.stdout.trimEnd().split('\n'), [
    '| Shape of the information | Component | Minimal syntax |', '|---|---|---|',
    syntax.stats, syntax.tasks, syntax.chart, syntax.tableOptions,
  ]);
});

test('CLI brief help fails without partial output for missing, undocumented or prototype property names', () => {
  for (const args of [[], ['stats', 'unknown'], ['constructor'], ['toString']]) {
    const r = run(['help', 'brief', ...args]);
    assert.equal(r.status, 2);
    assert.equal(r.stdout, '');
    assert.match(r.stderr, /Usage: raa help brief|No brief syntax/);
  }
});

test('CLI keeps full examples distinct from brief component syntax', () => {
  const full = run(['help', 'sequence']);
  const brief = run(['help', 'brief', 'sequence']);
  assert.equal(full.status, 0, full.stderr);
  assert.equal(brief.status, 0, brief.stderr);
  assert.match(full.stdout, /Example:/);
  assert.doesNotMatch(brief.stdout, /Example:/);
  assert.match(brief.stdout, /\`A -> B: request\`/);
  assert.ok(brief.stdout.length < full.stdout.length);
});

test('spec components have compact canonical help and full examples only on request', () => {
  const names = ['interview', 'mockup', 'what-if'];
  const brief = run(['help', 'brief', ...names]);
  assert.equal(brief.status, 0, brief.stderr);
  assert.deepEqual(brief.stdout.trimEnd().split('\n').slice(2), names.map((k) => syntax[k]));
  for (const name of names) assert.match(run(['help', name]).stdout, /Example:/);
});
