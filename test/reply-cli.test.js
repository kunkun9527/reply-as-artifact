import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { Readable, Writable } from 'node:stream';
import { main } from '../src/cli.js';
import { replyLines } from '../src/reply.js';
import { pageLink } from '../src/serve.js';

const draft = '# Reply example\n\n## A page\n\nA simple answer.\n';
const video = '# Reply example\n\n## The opening\n\n> A simple answer.\n';
const hostLines = (stdout) => stdout.split('\n').filter((line) => /^(?:reply|next): /.test(line));

function fixture(t) {
  const home = mkdtempSync(join(tmpdir(), 'raa-reply-'));
  t.after(() => rmSync(home, { recursive: true, force: true }));
  return {
    home,
    async run(argv, { source = draft, env = {}, scriptPath } = {}) {
      let stdout = '', stderr = '';
      const code = await main(argv, {
        env: { RAA_HOME: home, RAA_NO_OPEN: '1', RAA_NO_UPDATE_CHECK: '1', ...env },
        cwd: home, scriptPath, stdin: Readable.from([source]),
        stdout: new Writable({ write(chunk, _enc, cb) { stdout += chunk; cb(); } }),
        stderr: new Writable({ write(chunk, _enc, cb) { stderr += chunk; cb(); } }),
      });
      return { code, stdout, stderr };
    },
  };
}

test('reply: local HTML page with a space, after the success line and without a host action', async (t) => {
  const { home, run } = fixture(t);
  const result = await run(['render', '-', '-o', 'My page.html']);
  assert.equal(result.code, 0, result.stderr);
  const [path, reply] = result.stdout.split('\n');
  assert.equal(path, '✓ ' + join(home, 'My page.html'));
  const url = pathToFileURL(join(home, 'My page.html')).href;
  const label = url.replace(/[\\\[\]`*_<>]/g, '\\$&');
  assert.equal(reply, `reply: [${label}](${url})`);
  assert.deepEqual(hostLines(result.stdout), [reply]);
});

test('reply: reserved characters round-trip in a local file URL', async (t) => {
  const { home, run } = fixture(t);
  const output = 'A #100% page.html';
  const rendered = await run(['render', '-', '-o', output]);
  assert.equal(rendered.code, 0, rendered.stderr);
  const url = hostLines(rendered.stdout)[0].match(/\((file:[^)]*)\)$/)?.[1];
  assert.equal(fileURLToPath(url), join(home, output));
});

test('reply: DSH uses a direct path and acts only in the DSH host or install layout', async (t) => {
  const { home, run } = fixture(t);
  const path = join(home, 'My page.html').split('\\').join('/');
  const label = path.replace(/[\\\[\]`*_<>]/g, '\\$&');
  const expected = [
    `reply: [${label}](<${path}>)`,
    `next: If available, call present with the absolute page path ${JSON.stringify(path)} before replying.`,
  ];
  for (const host of [
    { env: { DSH_PROFILE: 'web' } },
    { scriptPath: '/home/test/.dsh/profiles/web/node_modules/reply-as-artifact/skills/reply-as-artifact/scripts/raa.mjs' },
  ]) {
    const result = await run(['render', '-', '-o', 'My page.html'], host);
    assert.equal(result.code, 0, result.stderr);
    assert.deepEqual(hostLines(result.stdout), expected);
  }
  // Exercise Windows spelling on every platform.
  const windows = replyLines('C:\\Users\\Name\\My page.html', null, { env: { DSH_PROFILE: 'web' } });
  assert.equal(windows[0], 'reply: [C:/Users/Name/My page.html](<C:/Users/Name/My page.html>)');
  assert.match(windows[1], /present.*"C:\/Users\/Name\/My page.html"/);
});

test('reply: the actual CLI serve link wins across hosts; only eligible Codex gets its browser instruction', async (t) => {
  const { home, run } = fixture(t);
  const info = { pid: process.pid, port: 8765, secret: 'fixture', startedAt: Date.now() };
  writeFileSync(join(home, 'serve.json'), JSON.stringify(info));
  const name = 'My page.html';
  const file = join(home, 'pages', name);
  const url = pageLink(info, 'pages', name);
  const reply = `reply: [${url.replace(/[_*]/g, '\\$&')}](${url})`;
  const args = ['render', '-', '-o', file];
  for (const [env, action] of [
    [{}, []],
    [{ DSH_PROFILE: 'web' }, [`next: If available, call present with the absolute page path ${JSON.stringify(file.split('\\').join('/'))} before replying.`]],
    [{ CODEX_THREAD_ID: 'fixture' }, [`next: If available, call open_in_codex with ${JSON.stringify({ target: { type: 'browser', url } })} before replying.`]],
  ]) {
    const result = await run(args, { env });
    assert.equal(result.code, 0, result.stderr);
    assert.ok(result.stdout.includes(`  link: ${url}\n`));
    assert.deepEqual(hostLines(result.stdout), [reply, ...action]);
  }
  const env = { CODEX_SESSION_ID: 'fixture' };
  assert.equal((await run(['config', 'set', 'open', 'off'])).code, 0);
  assert.deepEqual(hostLines((await run(args, { env })).stdout), [reply]);
  const unserved = await run(['render', '-', '-o', name], { env });
  assert.equal(unserved.code, 0, unserved.stderr);
  assert.match(hostLines(unserved.stdout).join('\n'), /^reply: \[file:\/\//);
  assert.equal(hostLines(unserved.stdout).length, 1);
});

test('reply: patch and video print a page reply, a failed draft does not print it', async (t) => {
  const { run } = fixture(t);
  assert.equal((await run(['render', '-', '-o', 'note.html'])).code, 0);
  const patch = await run(['patch', 'note.html', '--panel', 'A page'], { source: '## A page\n\nThe update.\n' });
  assert.equal(patch.code, 0, patch.stderr);
  assert.match(patch.stdout, /^reply: .*note\.html/m);
  const made = await run(['video', '-', '--voice', 'off', '-o', 'video.html'], { source: video });
  assert.equal(made.code, 0, made.stderr);
  assert.match(made.stdout, /^reply: .*video\.html/m);
  const bad = await run(['render', '-'], { source: '' });
  assert.notEqual(bad.code, 0);
  assert.deepEqual(hostLines(bad.stdout), []);
});
