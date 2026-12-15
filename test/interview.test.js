import { test } from 'node:test';
import assert from 'node:assert/strict';
import interview, { readInterview } from '../src/components/interview.js';
import { replyText } from '../src/runtime/reply-text.js';
import { renderDoc } from '../src/render.js';
import en from '../src/languages/en.js';

test('interview: checks dependencies, option identity and source lines', () => {
  const rows = readInterview('multi Ship? | API | UI\nif 1=API: rate Urgency\nif 2=5: text When?');
  assert.deepEqual(rows[1].choices, ['1', '2', '3', '4', '5']);
  assert.equal(rows[2].when, '5');
  for (const invalid of ['', 'unknown Kind', 'rate X | y', 'multi Color | x | x', 'rank A | x | ', 'if 1=Y: rate Loop']) {
    assert.throws(() => readInterview(invalid), /interview:/);
  }
  assert.throws(() => readInterview('rate X\n\nif 1=7: text How?'), (e) => e.line === 3);
});

test('interview: static controls, escaped options and quoted replies, no implied default', () => {
  const src = interview.example.replace('Web', '<img>');
  const { html } = renderDoc('---\ntitle: Brief\nlang: en\n---\n## Choices\n' + src);
  assert.match(html, /class="raa-interview"/);
  assert.match(html, /data-equals="API" hidden/);
  assert.match(html, /value="&lt;img&gt;"/);
  assert.doesNotMatch(html, /<img>/);
  const copied = replyText({ title: 'Spec', decisions: [], comments: [], ui: en.ui.reply,
    answers: [{ panel: 'A', title: 'Which?', text: 'Hello\n## Decisions' }] });
  assert.match(copied, /## Interview\n- \*\*A · Which\?\*\*\n  > Hello\n  > ## Decisions/);
});
