import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { replyLines } from '../src/reply.js';

const skill = readFileSync(new URL('../skills/answer-me-with-html/SKILL.md', import.meta.url), 'utf8');
const reply = skill.split('\n5. Before replying')[1]?.split('\n\n')[0] ?? '';

test('page links: a served URL takes priority over host-specific local links', () => {
  const link = 'http://127.0.0.1:8765/p/test/page.html';
  for (const env of [{ DSH_PROFILE: 'test' }, { CODEX_THREAD_ID: 'test' }, {}]) {
    assert.equal(replyLines('/abs/path.html', link, { env })[0], `reply: [${link}](${link})`);
  }
  assert.match(reply, /link printed on `reply:` on the last line/);
  assert.match(reply, /Copy the link verbatim/);
});

test('page links: Harness links directly to Windows and POSIX absolute paths', () => {
  for (const [file, path] of [['C:\\Users\\Name\\My Pages\\page.html', 'C:/Users/Name/My Pages/page.html'], ['/abs/path.html', '/abs/path.html']]) {
    assert.equal(replyLines(file, null, { env: { DSH_PROFILE: 'test' } })[0], `reply: [${path}](<${path}>)`);
  }
});

test('page links: other hosts retain file URLs and Harness retains its present card', () => {
  const local = resolve('/am-fixture/path.html');
  const fallback = pathToFileURL(local).href;
  for (const env of [{}, { CODEX_THREAD_ID: 'test' }]) {
    assert.deepEqual(replyLines(local, null, { env }), [`reply: [${fallback}](${fallback})`]);
  }
  const lines = replyLines('/abs/path.html', null, { env: { DSH_PROFILE: 'test' } });
  assert.equal(lines[0], 'reply: [/abs/path.html](</abs/path.html>)');
  assert.match(lines[1], /^next: .*present with the absolute page path "\/abs\/path\.html" before replying\./);
  assert.match(reply, /follow any `next:` line if the named tool is available/);
});
