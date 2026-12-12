// Install js-tiktoken outside the repository. Pass its absolute ESM entry path as argv[2].
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { readPage } from '../src/page.js';

if (!process.argv[2]) throw new Error('Pass the absolute path to js-tiktoken/dist/index.js');
const { getEncoding } = await import(pathToFileURL(resolve(process.argv[2])));
const encoder = getEncoding('o200k_base');
const root = fileURLToPath(new URL('..', import.meta.url));
const home = mkdtempSync(join(tmpdir(), 'raa-artifact-bench-'));
const cli = join(root, 'skills/reply-as-artifact/scripts/raa.mjs');
const run = (cwd, ...args) => execFileSync(process.execPath, [cli, ...args], {
  cwd, encoding: 'utf8', env: { ...process.env, RAA_HOME: home, RAA_NO_OPEN: '1', RAA_NO_UPDATE_CHECK: '1' },
});
const tokens = (text) => encoder.encode(text).length;

try {
  const help = [['sequence', 'state'], ['compare', 'ask'], ['code', 'review'], ['stats', 'chart'], ['er', 'api']]
    .map((ids) => ({
      ids, full: ids.reduce((n, id) => n + tokens(run(root, 'help', id)), 0),
      brief: tokens(run(root, 'help', 'brief', ...ids)),
    }));
  const edit = [
    ['examples/tcp.en.md', 'B'],
    ['examples/workflows/warehouse-rollout.md', 'D'],
    ['examples/workflows/queue-retry-review.md', 'C'],
  ].map(([file, panel], i) => {
    const source = join(root, file);
    const artifact = join(home, `artifact-${i}.html`);
    run(dirname(source), 'render', basename(source), '--style', 'off', '--no-open', '-o', artifact);
    return {
      file, panel, full: tokens(readPage(readFileSync(artifact, 'utf8')).source),
      outline: tokens(run(root, 'inspect', artifact)),
      selected: tokens(run(root, 'inspect', artifact, '--panel', panel)),
    };
  });
  console.log(JSON.stringify({ encoding: 'o200k_base', help, edit }, null, 2));
} finally {
  rmSync(home, { recursive: true, force: true });
}
