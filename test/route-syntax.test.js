import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { projectSyntax, skillDocs } from '../scripts/route-syntax.mjs';

test('core and the five route guides contain the canonical component syntax verbatim', () => {
  assert.equal(skillDocs.length, 6);
  for (const file of skillDocs) {
    const source = readFileSync(file, 'utf8');
    assert.equal(projectSyntax(source), source, `Run node scripts/route-syntax.mjs to update ${file.pathname}`);
  }
});

test('route syntax generation replaces only a single known generated block', () => {
  const wrapper = (body) => `Heading\n\n${body}\n\nRoute advice.\n`;
  const guide = '<!-- component-syntax: compare -->\nold syntax\n<!-- /component-syntax -->';
  const generated = projectSyntax(wrapper(guide));
  assert.match(generated, /^Heading\n\n<!-- component-syntax: compare -->/);
  assert.match(generated, /\| Compare options \| `compare` \|/);
  assert.match(generated, /\| A decision the user must make before you go on \| `ask/);
  assert.doesNotMatch(generated, /old syntax|\| `sequence/);
  assert.match(generated, /<!-- \/component-syntax -->\n\nRoute advice\.\n$/);
  assert.equal(projectSyntax(generated), generated);
  assert.throws(() => projectSyntax(guide.replace('compare', 'unknown')), /Unknown component syntax route/);
  assert.throws(() => projectSyntax(wrapper('no block')), /Expected one component syntax block/);
  assert.throws(() => projectSyntax(wrapper(`${guide}\n${guide}`)), /Expected one component syntax block/);
});

test('core routes and copied-page replies point to installed reference files', () => {
  const base = new URL('../skills/answer-me-with-html/', import.meta.url);
  const core = readFileSync(new URL('SKILL.md', base), 'utf8');
  const routes = [...core.matchAll(/^\|[^\n]+ \| `(references\/[^\n`]+\.md)` \|$/gm)].map((m) => m[1]);
  assert.deepEqual(routes, ['explain', 'compare', 'review', 'report', 'plan'].map((name) => `references/routes/${name}.md`).concat('references/codebase.md'));
  for (const path of routes.concat(['references/settings.md', 'references/reply.md', 'references/video.md'])) {
    assert.ok(core.includes(path), `missing installed guide reference: ${path}`);
    assert.match(readFileSync(new URL(path, base), 'utf8'), /^# /);
  }
});
