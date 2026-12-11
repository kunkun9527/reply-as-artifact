import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const SKILL = readFileSync(fileURLToPath(new URL('../skills/answer-me-with-html/SKILL.md', import.meta.url)), 'utf8');
const compare = readFileSync(new URL('../skills/answer-me-with-html/references/routes/compare.md', import.meta.url), 'utf8');
const step = SKILL.split('\n5. Before replying')[1]?.split('\n\n')[0] ?? '';
const always = SKILL.split('**Always on:**')[1]?.split('\n\n')[0] ?? '';
const choice = compare.split("\n").find((line) => line.includes("choice tool")) ?? '';

test('ask rule: the reply carries the page link before that tool asks', () => {
  assert.match(choice, /call it after sending the page link/);
  assert.match(choice, /Only the questions and option labels reach that tool, not the previews/);
});

test('ask rule: the choice tool is scoped to hosts that can ask questions', () => {
  assert.match(choice, /If the host has a choice tool/);
});

test('step 5: that choice tool is the one call allowed after the reply, on those hosts only', () => {
  assert.match(step, /link printed on `reply:` on the last line/);
  assert.match(step, /if the host has a choice tool .*call it \*\*after\*\* the reply/);
  assert.match(step, /No other tool call follows the reply/);
});

test('always-on ordering bullet names the same condition', () => {
  assert.match(always, /Render first, reply last with the link, then call the choice tool if needed \(see workflow\)/);
  assert.match(step, /if the host has a choice tool/);
});
