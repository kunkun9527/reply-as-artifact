import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const SKILL = readFileSync(fileURLToPath(new URL('../skills/answer-me-with-html/SKILL.md', import.meta.url)), 'utf8');

const section = (start, end) => {
  const from = SKILL.indexOf(start);
  assert.ok(from >= 0, `${start} is gone from SKILL.md`);
  const to = SKILL.indexOf(end, from + start.length);
  return SKILL.slice(from, to < 0 ? undefined : to);
};

const step1 = section('## 1. Decide:', '## 2. Workflow');
const alwaysOn = section('**Always on:**', '## 2. Workflow');
const step5 = section('5. Before replying', '\n\n');

// One test per acceptance scenario of #320.
test('#320 scenario 1: a delegated research report returns findings and renders no page', () => {
  assert.match(step1, /parent or coordinator asks for research, implementation, review or progress/);
  assert.match(step1, /return its requested format, findings and evidence, not a page/);
});

test('#320 scenario 2: an inherited always-on rule does not make a page for a review report', () => {
  assert.match(alwaysOn, /\[answer-me-with-html always-on\]/);
  assert.match(alwaysOn, /No page .*internal reports unless explicitly asked for a page/);
});

test('#320 scenario 3: the parent\'s reply to the user keeps the normal page rules', () => {
  assert.match(step1, /parent applies the page rules to its user reply/);
  assert.match(alwaysOn, /attach a page.*even short/);
});

test('#320 scenario 4: a page the parent asked for comes back with the verification details', () => {
  assert.match(step1, /If delegated a page explicitly, render it and return its path with all requested verification/);
  assert.match(step5, /If a parent requested a page, include its full verification details/);
});

test('#320 scenario 5: delegation alone never starts a video', () => {
  assert.match(step1, /video always needs an explicit video request/);
  assert.match(SKILL, /Only for an explicit explainer-video request, never automatically or just because a task was delegated/);
});

test('#320: the audience is judged by recipient and request, and the description is for user replies', () => {
  assert.match(step1, /Judge by recipient and request, not host or agent name/);
  assert.match(SKILL.split('\n---')[0], /Make a visual HTML answer when it helps more than text/);
  assert.match(SKILL.split('\n---')[0], /trivial answers and requests for plain text/);
});

test('#320 review: always-on keeps the explicit-page exception, and the line limit is for user replies', () => {
  assert.match(alwaysOn, /internal reports unless explicitly asked for a page/);
  assert.match(step5, /give the user only 2–3 lines/);
  assert.match(step5, /parent requested a page, include its full verification details/);
});
