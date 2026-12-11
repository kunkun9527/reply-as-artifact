// Project literal syntax rows into installed skill documents; keep rules outside the generated block.
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const read = (url) => readFileSync(url, 'utf8');
const rows = JSON.parse(read(new URL('./component-syntax.json', import.meta.url)));
const core = 'table callout kv fold tabs quote code image math';
export const routeComponents = Object.freeze({
  explain: 'flow state sequence tree timeline steps',
  compare: 'compare table ask stats kv',
  review: 'quote diff review annot tasks',
  report: 'stats chart limits tableOptions tasks timeline',
  plan: 'changes er class api diff tasks',
});
const routes = { ...routeComponents, core, all: 'flow state er class api sequence tree timeline limits chart annot kv callout ask table stats tasks fold tabs compare review image quote steps changes diff code' };
export const skillDocs = [
  new URL('../skills/answer-me-with-html/SKILL.md', import.meta.url),
  ...Object.keys(routeComponents).map((name) => new URL(`../skills/answer-me-with-html/references/routes/${name}.md`, import.meta.url)),
];

const start = '<!-- component-syntax: ';
const end = '<!-- /component-syntax -->';
const block = /^<!-- component-syntax: ([a-z]+) -->\r?\n[\s\S]*?^<!-- \/component-syntax -->$/gm;

export function projectSyntax(text) {
  const matches = [...text.matchAll(block)];
  if (matches.length !== 1 || text.split(start).length !== 2 || text.split(end).length !== 2) {
    throw new Error('Expected one component syntax block per guide');
  }
  return text.replace(block, (_, name) => {
    if (!Object.hasOwn(routes, name)) throw new Error(`Unknown component syntax route: ${name}`);
    const syntax = routes[name].split(' ').map((id) => {
      if (!Object.hasOwn(rows, id)) throw new Error(`Missing canonical syntax for ${id}`);
      return rows[id];
    });
    return [
      `${start}${name} -->`,
      '| Shape of the information | Component | Minimal syntax |',
      '|---|---|---|',
      ...syntax,
      end,
    ].join(text.includes('\r\n') ? '\r\n' : '\n');
  });
}

export function updateRouteSyntax() {
  for (const file of skillDocs) {
    const original = read(file);
    const generated = projectSyntax(original);
    if (original !== generated) writeFileSync(file, generated);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) updateRouteSyntax();
