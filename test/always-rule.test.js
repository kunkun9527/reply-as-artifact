import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const marker = '[answer-me-with-html always-on]';

test('already installed always-on rules retain their marker, no-open behavior, and link contract', () => {
  const skill = read('skills/answer-me-with-html/SKILL.md');
  const rule = skill.split('\n').find((line) => line.includes(marker));
  assert.ok(rule, 'the old marker still selects the old behavior');
  assert.match(rule, /--no-open/);
  assert.match(rule, /Render first, reply last with the link/);
  assert.match(rule, /plain-text requests/);
  assert.match(rule, /internal reports unless explicitly asked/);
});

test('the landing pages show a one-page request without recommending a global rule', () => {
  for (const file of ['README.md', 'README.zh-CN.md', 'site/i18n/en.js', 'site/i18n/zh.js']) {
    const contents = read(file);
    assert.ok(!contents.includes(marker), file);
    assert.match(contents, /rollout plan into an HTML artifact|上线计划做成一页 HTML/, file);
  }
  assert.ok(read('site/template.html').includes('{{i_first_prompt}}'));
});
