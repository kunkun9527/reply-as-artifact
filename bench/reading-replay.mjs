// Controlled replay, not a new agent trial. Build each checkout before measuring it.
// Usage: node bench/reading-replay.mjs /absolute/path/to/js-tiktoken/dist/index.js <checkout> [checkout ...]
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const [, , tokenizer, ...checkouts] = process.argv;
assert(tokenizer && checkouts.length, 'Pass the js-tiktoken ESM entry path and one or more built checkouts.');
const { getEncoding } = await import(pathToFileURL(resolve(tokenizer)));
const encoder = getEncoding('o200k_base');
const tokens = text => encoder.encode(text).length;
const archive = fileURLToPath(new URL('./results/reading-budget-2026-12/', import.meta.url));
const manifest = JSON.parse(readFileSync(join(archive, 'results.json'), 'utf8'));
const samples = manifest.samples.filter(s => s.group === 'after');
const edges = manifest.edgeSamples.filter(s => s.group === 'after');
const sum = values => values.reduce((a, b) => a + b, 0);
const mean = values => sum(values) / values.length;

const output = checkouts.map(checkout => {
  const root = resolve(checkout);
  const skill = join(root, 'skills/reply-as-artifact');
  const cli = join(skill, 'scripts/raa.mjs');
  const home = mkdtempSync(join(tmpdir(), 'raa-reading-replay-'));
  const env = { ...process.env, RAA_HOME: home, RAA_NO_OPEN: '1', RAA_NO_UPDATE_CHECK: '1' };
  const run = (...args) => execFileSync(process.execPath, [cli, ...args], { cwd: home, encoding: 'utf8', env });
  const readGuide = name => readFileSync(join(skill, name), 'utf8');
  const countRead = ({ name }) => ({
    name,
    tokens: tokens(name.startsWith('help ') ? run(...name.split(' ')) : readGuide(name)),
  });
  try {
    const pages = samples.map(({ topic, path, draft, input, reads }) => {
      const readsHere = reads.map(countRead);
      const source = join(archive, path);
      const markdown = readFileSync(source, 'utf8');
      assert.equal(createHash('sha256').update(markdown).digest('hex'), draft.sha256, source);
      const page = join(home, topic + '.html');
      run('render', source, '-o', page, '--no-open');
      return {
        topic, reads: readsHere, instructionTokens: sum(readsHere.map(r => r.tokens)),
        historicalInstructionTokens: input, draftTokens: tokens(markdown),
        historicalDraftTokens: draft.tokens, renderedBytes: statSync(page).size,
      };
    });
    const edgeReads = edges.map(({ topic, events, input }) => {
      const reads = events.filter(e => e.kind === 'guide' || e.kind === 'help').map(countRead);
      return { topic, reads, instructionTokens: sum(reads.map(r => r.tokens)), historicalInstructionTokens: input };
    });
    const edgeProbes = JSON.parse(execFileSync(process.execPath, [join(archive, 'edge.mjs'), root], { encoding: 'utf8', env }));
    const route = 'references/routes/spec.md';
    const ids = ['mockup', 'interview', 'what-if'];
    const spec = existsSync(join(skill, route)) ? {
      guide: tokens(readGuide(route)),
      brief: tokens(run('help', 'brief', ...ids)),
      full: ids.map(id => ({ id, tokens: tokens(run('help', id)) })),
    } : null;
    return {
      checkout: root, spec, coreTokens: tokens(readGuide('SKILL.md')), pages, edgeReads, edgeProbes,
      meanInstructionTokens: mean(pages.map(p => p.instructionTokens)), meanDraftTokens: mean(pages.map(p => p.draftTokens)),
      rendered: pages.length,
    };
  } finally {
    rmSync(home, { recursive: true, force: true });
  }
});
console.log(JSON.stringify({ method: 'Fixed December B reads and archived drafts; no agent/API requests or new author sessions.', encoding: 'o200k_base', checkouts: output }, null, 2));
