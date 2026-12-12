// Reading groups are page-only. Start with the parser's original Markdown and fence blocks so lint and source offsets remain intact.
import { Lexer } from 'marked';
import { COMPONENTS, RAW_LANGS } from './components/index.js';
import { parseAttrs } from './attrs.js';
import { esc } from './svg/text.js';

const CODE_TABS_EXAMPLE = '```js title=Browser\nstart()\n```\n```sh title=Shell\nam help\n```\n{tabs}';
const SECTION_TABS_EXAMPLE = '### Overview {tab}\nA short description.\n### Examples {tab}\nAn example.';
const CODE_TABS = /^ {0,3}\{tabs(?=\s|\}|$)/;
const TAB = /\s*\{tab(?=\s|\}|$)(.*)$/;
const READING_MARK = /\{(?:fold|tabs?)(?=\s|\}|$)/m;
const FOLD_EXAMPLE = '### Implementation {fold where="src/app.js:8-12"}\nDetails go here.';
const HEADING = /^ {0,3}###\s+(.*?)(?:[ \t]+#+)?[ \t]*$/;
const FOLD = /\s*\{fold(?=\s|\}|$)(.*)$/;
const FOLD_ATTR = /^(?:\s+(open|where=(?:"[^"\n]+"|'[^'\n]+'|[^\s"'{}]+)))*\s*$/;
const FILE_ATTR = /where=(?:"([^"]+)"|'([^']+)'|([^\s"'{}]+))/;

// Decompose only the Markdown blocks that can contain reading syntax; Markdown's lexer protects fenced code, raw HTML and lists.
function splitMarkdown(block) {
  if (block.type !== 'md' || !READING_MARK.test(block.text) && !/^ {0,3}###\s/m.test(block.text)) return [block];
  let offset = 0;
  let start = 0;
  let line = block.line;
  let startLine = line;
  const result = [];
  const add = (end) => {
    const text = block.text.slice(start, end);
    if (text.trim()) result.push({ ...block, line: startLine, text });
  };
  for (const token of Lexer.lex(block.text, { gfm: true })) {
    const raw = token.raw;
    const isHeading = token.type === 'heading' && token.depth === 3;
    const heading = isHeading ? raw.split('\n')[0].match(HEADING) : null;
    if (heading) {
      add(offset);
      result.push({ type: 'reading-heading', title: heading[1], text: raw, line });
      start = offset + raw.length;
      startLine = line + raw.split('\n').length - 1;
    } else if (token.type === 'paragraph') {
      let rowOffset = offset;
      let rowLine = line;
      for (const row of raw.match(/[^\n]*\n|[^\n]+$/g) ?? []) {
        if (CODE_TABS.test(row.trimEnd())) {
          add(rowOffset);
          result.push({ type: 'code-tabs', text: row.trim(), line: rowLine });
          start = rowOffset + row.length;
          startLine = rowLine + 1;
        }
        rowOffset += row.length;
        rowLine++;
      }
    }
    offset += raw.length;
    line += raw.split('\n').length - 1;
  }
  add(block.text.length);
  return result;
}

function problem(ctx, host, message, line, component = 'fold', example = FOLD_EXAMPLE) {
  const err = new host.RenderError(message, { component, line, example });
  if (!ctx.errors) throw err;
  ctx.errors.push(err);
}

function foldSettings(rest) {
  if (!rest.endsWith('}')) return null;
  const attrs = rest.slice(0, -1);
  if (!FOLD_ATTR.test(attrs)) return null;
  const files = [...attrs.matchAll(new RegExp(FILE_ATTR.source, 'g'))];
  // Tokenise quoted where values before counting flags; a file label can contain spaces (including the word "open").
  const openFlags = attrs.replace(new RegExp(FILE_ATTR.source, 'g'), '').trim().split(/\s+/).filter(Boolean);
  if (files.length > 1 || openFlags.length > 1) return null;
  const where = files[0]?.slice(1).find((part) => part !== undefined);
  return { where, open: openFlags.length === 1 };
}


const toMarkdown = (block) => ({ type: 'md', text: block.text, line: block.line });
const isCode = (block) => block?.type === 'fence' && !COMPONENTS.has(block.lang) && !RAW_LANGS.has(block.lang);
const tabsProblem = (ctx, host, message, line, code) =>
  problem(ctx, host, 'tabs: ' + message, line, 'tabs', code ? CODE_TABS_EXAMPLE : SECTION_TABS_EXAMPLE);

export function checkReadingPlacement(blocks, ctx, host, reason) {
  for (const b of blocks.flatMap((b) => b.type === 'md' && READING_MARK.test(b.text) ? splitMarkdown(b) : [])) {
    if (b.type === 'reading-heading' && FOLD.test(b.title)) problem(ctx, host, 'fold ' + reason, b.line);
    if (b.type === 'code-tabs' || b.type === 'reading-heading' && TAB.test(b.title)) {
      tabsProblem(ctx, host, reason, b.line, b.type === 'code-tabs');
    }
  }
}

function tabsHtml(items, ctx, panelTitle) {
  const id = `raa-tabs-${ctx.readingSeq = (ctx.readingSeq ?? 0) + 1}`;
  ctx.stats.components.tabs = (ctx.stats.components.tabs ?? 0) + 1;
  const labels = items.map(({ title }, i) =>
    `<button type="button" class="raa-tab" id="${id}-label-${i}" role="tab" aria-controls="${id}-panel-${i}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${esc(title)}</button>`).join('');
  const panels = items.map(({ title, body }, i) =>
    `<section class="raa-tab-panel" id="${id}-panel-${i}" role="tabpanel" aria-labelledby="${id}-label-${i}" tabindex="0"><h3 class="raa-tab-heading">${esc(title)}</h3>${body}</section>`).join('');
  return `<div class="raa-tabs" data-raa-present><div class="raa-tablist" role="tablist" aria-label="${esc(panelTitle)}">${labels}</div>${panels}</div>`;
}

function codeTitle(block) {
  const { title, src } = parseAttrs(block.args);
  const basename = typeof src === 'string' ? src.split(/[\\/]/).filter(Boolean).at(-1) : '';
  return (typeof title === 'string' && title.trim()) || basename || block.lang || 'text';
}

// The tab label already names the code; a header title that only repeats it is hidden (tabs.css). A longer title, such as
// the full path behind a basename label, stays.
function markRepeatedCodeTitle(body, title) {
  return body.replace(/<span class="raa-code-title"([^>]*)>([^<]*)<\/span>/, (span, attrs, text) =>
    text === esc(title) ? `<span class="raa-code-title raa-code-title--tab"${attrs}>${text}</span>` : span);
}

// Replace only a contiguous run of code fences immediately before the marker. The ordinary renderer still validates each fence.
// Any intervening Markdown, diagram, or review is a different block, not a tab.
function renderWithCodeTabs(blocks, ctx, host, renderPanel, panelTitle) {
  const output = [];
  let bucket = [];
  for (const block of blocks) {
    if (block.type !== 'code-tabs') {
      bucket.push(block);
      continue;
    }
    let first = bucket.length;
    while (first > 0 && isCode(bucket[first - 1])) first--;
    if (block.text !== '{tabs}' || bucket.length - first < 2 || bucket.length - first > 6) {
      tabsProblem(ctx, host, 'write {tabs} alone right after 2–6 consecutive code blocks', block.line, true);
      continue;
    }
    output.push(renderPanel(bucket.slice(0, first), ctx, host));
    output.push(tabsHtml(bucket.slice(first).map((code) => {
      const title = codeTitle(code);
      return { title, body: markRepeatedCodeTitle(renderPanel([code], ctx, host), title) };
    }), ctx, panelTitle));
    bucket = [];
  }
  output.push(renderPanel(bucket, ctx, host));
  return output.filter(Boolean).join('\n');
}

export function renderReadingPanel(blocks, ctx, host, renderPanel, panelTitle) {
  if (!blocks.some((b) => b.type === 'md' && READING_MARK.test(b.text))) return renderPanel(blocks, ctx, host);
  const parts = blocks.flatMap(splitMarkdown);
  if (!parts.some((b) => b.type === 'code-tabs' || b.type === 'reading-heading' && (FOLD.test(b.title) || TAB.test(b.title)))) {
    return renderPanel(blocks, ctx, host);
  }
  const output = [];
  let bucket = [];
  let section;
  let tabs = [];
  const flush = () => {
    if (!bucket.length && !section) return;
    const body = renderWithCodeTabs(bucket, ctx, host, renderPanel, panelTitle);
    if (section?.type === 'fold') {
      const location = section.where ? `<code class="raa-fold-where">${esc(section.where)}</code>` : '';
      output.push(`<details class="raa-fold" data-raa-present${section.open ? ' open' : ''}><summary><span>${esc(section.title)}</span>${location}</summary><div class="raa-fold-body">${body}</div></details>`);
    } else if (section?.type === 'tab') {
      tabs.push({ ...section, body });
    } else {
      output.push(body);
    }
    bucket = [];
    section = undefined;
  };
  const flushTabs = () => {
    if (!tabs.length) return;
    if (tabs.length === 1) tabsProblem(ctx, host, 'put at least two consecutive ### headings with {tab} in a group', tabs[0].line, false);
    else output.push(tabsHtml(tabs, ctx, panelTitle));
    tabs = [];
  };
  for (const block of parts) {
    if (block.type !== 'reading-heading') {
      bucket.push(block);
      continue;
    }
    const fold = block.title.match(FOLD);
    const tab = block.title.match(TAB);
    if (!fold && !tab && !section && !tabs.length) {
      bucket.push(toMarkdown(block));
      continue;
    }
    flush();
    if (!tab) flushTabs();
    if (!fold && !tab) {
      bucket.push(toMarkdown(block));
      continue;
    }
    const title = block.title.slice(0, (fold ?? tab).index).trim();
    if (fold) {
      const settings = foldSettings(fold[1]);
      if (!title || !settings) {
        problem(ctx, host, 'fold: use a title, an optional open flag and one optional where="file:line" label', block.line);
        continue;
      }
      section = { type: 'fold', title, ...settings };
      ctx.stats.components.fold = (ctx.stats.components.fold ?? 0) + 1;
    } else if (!title || tab[1] !== '}') {
      tabsProblem(ctx, host, 'use a title followed by the bare {tab} marker', block.line, false);
    } else {
      section = { type: 'tab', title, line: block.line };
    }
  }
  flush();
  flushTabs();
  return output.filter(Boolean).join('\n');
}
