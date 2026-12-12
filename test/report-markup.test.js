import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { md, mdInline, collectHtmlNotes } from '../src/markdown.js';
import { renderDoc } from '../src/render.js';

const draft = (body, lang = 'en') =>
  ['---', 'title: Release', 'style: off', 'theme: blueprint', `lang: ${lang}`, '---', '## Checks', body].join('\n');

test('task lines stay GFM lists and use native, accessible, toggleable controls', () => {
  const html = md('- [ ] Add **pool-limit** validation | Devon | Mar 21\n- [x] Roll back | Mira\n  - Nested ordinary\n  - [ ] Nested task\n- Ordinary');
  assert.match(html, /<li class="raa-task"><div class="raa-task-row"><input class="raa-task-check" type="checkbox" aria-label="Add \*\*pool-limit\*\* validation">/);
  assert.match(html, /Add <strong>pool-limit<\/strong> validation<\/span>.*raa-task-owner">Devon<\/span>.*raa-task-due">Mar 21/);
  assert.match(html, /aria-label="Roll back" checked>/);
  assert.match(html, /<ul>\s*<li>Nested ordinary<\/li>\s*<li class="raa-task">/);
  assert.match(html, /<li>Ordinary<\/li>/);
  assert.doesNotMatch(html, /disabled/);
  assert.match(md('1. [x] Ship today | Alex'), /<ol>\s*<li class="raa-task">/);
  assert.match(md('- [ ] First paragraph | Mira\n\n  Further details.'), /<p>Further details\.<\/p>/);
});

test('task fields ignore protected separators and preserve literal Markdown', () => {
  const html = md('- [ ] Test `a | b` with [explanation](https://example.com) | Devon\n- [ ] Bitwise a \\| b\n- Ordinary a | b');
  assert.match(html, /Test <code>a \| b<\/code> with <a href="https:\/\/example.com">explanation<\/a>/);
  assert.match(html, /raa-task-owner">Devon/);
  assert.match(html, /class="raa-task-text">Bitwise a \| b<\/span>/);
  assert.match(html, /<li>Ordinary a \| b<\/li>/);
});

test('tags work inline and in tables without affecting links, code, or escapes', () => {
  const out = mdInline('[[Neutral]] **[[Warning|warn]]** [[Done|ok]] [[Failure|err]] [[Reference|accent]] [[&<script>]] `[[Literal]]` \\[[Escaped]] [[link]](https://example.com)');
  assert.match(out, /class="raa-tag">Neutral/);
  assert.match(out, /<strong><span class="raa-tag raa-tag--warn">Warning<\/span><\/strong>/);
  for (const tone of ['ok', 'err', 'accent']) assert.match(out, new RegExp(`class="raa-tag raa-tag--${tone}"`));
  assert.match(out, /class="raa-tag">&amp;&lt;script&gt;/);
  assert.match(out, /<code>\[\[Literal\]\]<\/code>/);
  assert.match(out, /\[\[Escaped\]\]/);
  assert.match(out, /<a href="https:\/\/example.com">\[link\]<\/a>/);
  const table = md('| [[Head|ok]] | B |\n| --- | --- |\n| [[First|accent]] | [[Second\\|warn]] |\n| Other | `[[Code\\|err]]` |\n{table sort}');
  assert.match(table, /data-raa-table="sort"/);
  assert.match(table, /<th><span class="raa-tag raa-tag--ok">Head<\/span><\/th>/);
  assert.match(table, /<td><span class="raa-tag raa-tag--accent">First<\/span><\/td>\s*<td><span class="raa-tag raa-tag--warn">Second/);
  assert.match(table, /<td><code>\[\[Code\|err\]\]<\/code><\/td>/);
});

test('risk cells localize their labels and preserve old status words and non-cell prose', () => {
  const body = 'risk:low outside a cell\n\n| Item | Risk | Status |\n| --- | --- | --- |\n| A | risk:low | ok Approved |\n| B | risk:med **Pending** | warn Soon |\n| C | risk:high | no Blocked |';
  const { html } = renderDoc(draft(body, 'zh-CN'));
  assert.match(html, /data-theme="blueprint"/);
  assert.match(html, /<p>risk:low outside a cell<\/p>/);
  for (const [level, label] of [['low', '低'], ['med', '中'], ['high', '高']]) assert.ok(html.includes(`class="raa-risk raa-risk--${level}"><span class="raa-risk-dot" aria-hidden="true"></span><span>${label}</span>`));
  assert.match(html, /<strong>Pending<\/strong>/);
  for (const status of ['ok', 'warn', 'no']) assert.ok(html.includes(`class="raa-status raa-status--${status}"`));
  assert.match(md('risk:maybe\n\n| A | B |\n| --- | --- |\n| a risk:maybe | `risk:high` |'), /<td>a risk:maybe<\/td>\s*<td><code>risk:high<\/code><\/td>/);
});

test('task, tag and risk mistakes report source lines and actionable examples together', () => {
  const source = draft('- [ ] Task | Devon | Wednesday | extra\n- [ ] Task | | Friday\n- [ ] Task |\n\n[[|ok]]\n[[Unknown|woops]]\n[[Two|ok|warn]]\n\n| A | B |\n| --- | --- |\n| [[Inside\\|bad]] | risk:maybe |');
  const { status, stderr } = spawnSync(process.execPath, ['bin/raa.js', 'render', '-'], { input: source, encoding: 'utf8' });
  assert.notEqual(status, 0);
  for (const [line, syntax] of [[8,'task'], [9,'task'], [10,'task'], [12,'tag'], [13,'tag'], [14,'tag'], [18,'tag'], [18,'risk']]) {
    assert.match(stderr, new RegExp(`✗ L${line} \\[${syntax}\\][^]*Correct example:`));
  }
  assert.equal((stderr.match(/Correct example:/g) ?? []).length, 8, stderr);
});

test('report enhancements stay out of legacy video Markdown', () => {
  const result = collectHtmlNotes(() => md('- [x] Task | Owner\n\n[[Label|bad]]\n\n| A | B |\n| --- | --- |\n| a | risk:low |'), { reports: false });
  assert.match(result.result, /disabled="" type="checkbox"/);
  assert.match(result.result, /Task \| Owner/);
  assert.match(result.result, /\[\[Label\|bad\]\]/);
  assert.match(result.result, /<td>risk:low<\/td>/);
  assert.equal(result.notes.length, 0);
});

test('diagnostics skip identical spellings in code and plain prose', () => {
  const source = draft('`[[Wrong|tone]]` is an example.\n\n[[Wrong|tone]]\n\nrisk:wrong in plain text\n\n| A | B |\n| --- | --- |\n| item | risk:wrong |');
  assert.throws(() => renderDoc(source), ({ errors }) => {
    assert.deepEqual(errors.map(({ line, component }) => [line, component]), [[10,'tag'], [16,'risk']]);
    return true;
  });
});
