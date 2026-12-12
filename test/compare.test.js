import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import { renderDoc } from '../src/render.js';

const cli = fileURLToPath(new URL('../skills/reply-as-artifact/scripts/raa.mjs', import.meta.url));
const draft = (body, { lang = 'en', theme = 'blueprint' } = {}) => `---\nlang: ${lang}\nstyle: off\ntheme: ${theme}\n---\n## A Choices\n${body}\n`;
const compare = (body) => `\`\`\`compare\n${body}\n\`\`\``;
const source = compare(`A · Inline setTimeout
Smallest diff, but timers leak.
+ No new code
- Leaks on unmount
* B · useDebounce hook | Shared **API**
+ Reusable
+ Cancels in-flight requests
- One more hook
  :::flow
  Type -> Wait -> Search
  :::
C · Server-side throttle
~ Needs backend deploy`);

test('compare: the three documented options render on blueprint with a nested preview and localized badge', () => {
  const { html, stats } = renderDoc(draft(source, { lang: 'zh' }));
  assert.match(html, /data-theme="blueprint"/);
  assert.equal([...html.matchAll(/<article class="raa-compare-option/g)].length, 3);
  assert.match(html, /class="raa-compare-description"><p>Smallest diff, but timers leak\.<\/p>/);
  assert.match(html, /raa-compare-option--preferred"><header><h3>B · useDebounce hook<\/h3>/);
  assert.match(html, /raa-compare-recommended">推荐<\/span><span class="raa-compare-label">Shared <strong>API<\/strong>/);
  assert.match(html, /raa-compare-pro.*✓<\/span><span>No new code/);
  assert.match(html, /raa-compare-con.*✗<\/span><span>Leaks on unmount/);
  assert.match(html, /raa-compare-neutral.*•<\/span><span>Needs backend deploy/);
  assert.match(html, /raa-compare-preview"><figure class="raa-diagram[^"]*"[\s\S]*?<svg/);
  assert.match(html, /@media \(prefers-reduced-motion: reduce\), print \{ .raa-compare-option \{ transition: none/);
  assert.deepEqual(stats.components, { compare: 1, flow: 1 });
});

test('compare: a ::: block uses the same indented preview syntax, and all prose remains visible without a script', () => {
  const { html } = renderDoc(draft(':::compare\nFirst\n  An ambiguous length without punctuation\n  :::js\n  let n = 2;\n  :::\nSecond\n~ Wait\n:::'));
  assert.match(html, /raa-compare-description"><p>An ambiguous length without punctuation/);
  assert.match(html, /raa-compare-preview"><figure class="raa-codeblock"/);
  assert.match(html.replace(/<\/?i(?=[ >])[^>]*>/g, ''), /<span class="raa-ln">let n = 2;<\/span>/);
  assert.doesNotMatch(html.match(/<script>([^]*?)<\/script>/)?.[1] ?? '', /raa-compare/);
  assert.doesNotMatch(renderDoc(draft('No comparison')).html, /\.raa-compare-option\s*\{/);
});

const badInputs = [
  ['too few options', 'Only', 8, 'write 2 to 4 options, not 1'],
  ['too many options', 'A\nB\nC\nD\nE', 12, 'write 2 to 4 options, not 5'],
  ['point before a title', '+ Nice\nA\nB', 8, 'write an option title before its points'],
  ['empty point', 'A\n+\nB', 9, 'write text after the point marker'],
  ['empty title', '* | Tag\nA\nB', 8, 'write a title'],
  ['empty tag', 'A |\nB', 8, 'one non-empty tag'],
  ['too many tag fields', 'A | One | Two\nB', 8, 'one non-empty tag'],
  ['preview before a title', '  :::js\n  :::\nA\nB', 8, 'put a preview under an option'],
  ['duplicate preview', 'A\n  :::js\n  code\n  :::\n  :::flow\n  A -> B\n  :::\nB', 12, 'one preview per option'],
  ['unclosed preview', 'A\n  :::js\nB', 9, 'the preview block is not closed'],
  ['unindented preview', 'A\n:::js\nB', 9, 'indent a preview under its option'],
  ['description before a title', 'A sentence.\nA\nB', 8, 'start with an option title'],
];
for (const [name, body, line, detail] of badInputs) {
  test(`compare: reports ${name} with the draft line and an example`, () => {
    assert.throws(() => renderDoc(draft(compare(body))), (err) => err.line === line && err.message.includes(detail) && err.example.includes('\`\`\`compare'));
  });
}

test('compare: bundled CLI renders valid cards and reports all broken blocks in a single run', () => {
  const dir = mkdtempSync(join(tmpdir(), 'raa-compare-'));
  try {
    const out = join(dir, 'cards.html');
    const run = (input) => spawnSync(process.execPath, [cli, 'render', '-', '-o', out], {
      cwd: dir, input, encoding: 'utf8', env: { ...process.env, RAA_HOME: dir, RAA_NO_OPEN: '1', RAA_NO_UPDATE_CHECK: '1' },
    });
    const good = run(draft(source));
    assert.equal(good.status, 0, good.stderr);
    assert.match(readFileSync(out, 'utf8'), /raa-compare-recommended">Recommended/);
    const bad = run(draft(`${compare('Only')}\n${compare('Second only')}`));
    assert.equal(bad.status, 1, bad.stderr);
    assert.match(bad.stderr, /✗ L8 .*compare:/);
    assert.match(bad.stderr, /✗ L11 .*compare:/);
    assert.equal([...bad.stderr.matchAll(/Correct example:/g)].length, 2);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
