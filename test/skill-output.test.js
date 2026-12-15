import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const skill = readFileSync(fileURLToPath(new URL('../skills/reply-as-artifact/SKILL.md', import.meta.url)), 'utf8');
const render = readFileSync(new URL('../skills/reply-as-artifact/references/render.md', import.meta.url), 'utf8');
const corrections = render.split('## Corrections and warnings')[1]?.split('## Editing an existing panel')[0] ?? '';
const workflow = skill.split('\n## Render and fix\n')[1]?.split('\n## ')[0];
const readingMap = skill.split('\n## Reading map\n')[1]?.split('\n## ')[0] ?? '';

test('skill: keep the default output, fall back to the temporary folder, and use -o only when asked or refused', () => {
  assert.ok(workflow, 'render section exists');
  const firstRender = workflow.indexOf('render - <<');
  const outputChoice = workflow.indexOf('Keep the default output');
  assert.ok(outputChoice >= 0 && outputChoice < firstRender, 'output guidance precedes the first render example');

  assert.match(workflow.slice(outputChoice, firstRender), /Use `-o "\/absolute\/page\.html"` only if requested or writing fails/);
  assert.match(readingMap, /Setup fails or render diagnostics don't suffice: `references\/render\.md`/);
  const guidance = render.split('## Output location')[1]?.split('## Corrections and warnings')[0] ?? '';
  assert.match(guidance, /Keep the default output/);
  assert.match(guidance, /sandbox denies `~\/\.reply-as-artifact\/pages`/);
  assert.match(guidance, /uses a private, disposable system temp folder and prints a `!` notice/);
  assert.match(guidance, /only if the user wants workspace output or raa says `Cannot write the page`/);
  assert.match(guidance, /-o "<absolute-workspace-path>\/\.tmp\/answers\/topic\.html"/);
  assert.match(guidance, /takes an HTML filename; raa creates parents/);
  assert.match(guidance, /`RAA_HOME` only to move the full data directory/);

  const retry = corrections;
  assert.match(retry, /--replace .*for data or temp `pages\/`/);
  assert.match(retry, /reuse the same quoted explicit `-o` path/);
});

test('skill: errors are read all at once and fixed in the saved draft, not in a new heredoc', () => {
  const core = skill.split('Read the output:')[1]?.split('\n## ')[0] ?? '';
  assert.match(core, /fix the flagged lines in the saved `draft:` file \(or your original file\) and render that file, never another heredoc/);
  assert.match(core, /Split long sentences. Retry STE at most twice; disclose remaining warnings/);
  const read = corrections;
  assert.match(read, /Read all line-ordered errors and their `Correct example:` blocks; fix every flagged line/);
  assert.match(read, /`draft: <path>`/);
  assert.match(read, /edit only the flagged lines in this saved stdin file, then `raa render <path>`; do not send a fresh heredoc/);
  assert.match(read, /After a `✓`, re-render with `--replace.*reuse the same quoted explicit `-o` path/);
  assert.match(read, /retry at most twice/);
});

test('skill: an unanswered ask is not agreement, in the new and the old reply wording', () => {
  const section = readFileSync(new URL('../skills/reply-as-artifact/references/reply.md', import.meta.url), 'utf8');
  assert.match(skill, /\$\{CLAUDE_SKILL_DIR\}\/references\/reply\.md/);
  const rule = section.split('\n').find((line) => line.includes('`(not answered; suggested: X)`')) ?? '';
  assert.match(rule, /the older `\(not answered; suggestion kept\)`/);
  assert.match(rule, /mean no choice, never agreement with X/);
  assert.match(rule, /Ask in chat if that decision matters/);
});
