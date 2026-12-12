// Markdown → HTML (GFM). Extras: $…$ and $$ math (math.js); tables get a horizontally scrolling wrapper and opt in to sort / filter
// with a following {table ...} line; status words in cells render as badges; an image on its own line becomes a captioned figure;
// raw HTML is filtered (see raw-html.js): a placeholder such as <host> shows as text, tags that break the page are escaped, event handlers and javascript: links are removed.

import { Marked, Lexer } from 'marked';
import { filterBlocks, filterInline } from './raw-html.js';
import { mathExtension } from './math.js';
import { parseAttrs } from './attrs.js';
import { esc } from './svg/text.js';
import { REPORT_EXAMPLES, reportTag, tableWithTags, taskItem, riskCell } from './report-markup.js';

// What the raw-HTML filter changed while collectHtmlNotes is running. Rendering is synchronous, so nothing leaks between calls.
let sink = null;
const note = (at, message) => sink?.push({ at, message });

// Whether $ starts a formula (src/math.js). A video draft turns it off: scenes have no math styles.
let mathOn = true;
let reportsOn = true;

// Runs render() and returns its result with the notes about the raw HTML it changed: [{ at, message }], at being the tag as the draft wrote it.
// A formula that Temml cannot read adds a note too, { at, message, math: true }, at being the formula as the draft wrote it.
export function collectHtmlNotes(render, { math = true, reports = true } = {}) {
  const outer = sink;
  const outerMath = mathOn;
  const outerReports = reportsOn;
  const notes = [];
  sink = notes;
  mathOn = math;
  reportsOn = reports;
  try {
    return { result: render(), notes };
  } finally {
    sink = outer;
    mathOn = outerMath;
    reportsOn = outerReports;
  }
}

const marked = new Marked({ gfm: true });
// parseInline reads one run of inline text and hands the hook inline tokens, so it gets its own parser.
const inline = new Marked({ gfm: true });

const TABLE_ATTR = /^\{table\s+([^{}]*)\}$/;
let tableUi;
let tableInteractive = true;

// A {table ...} line immediately after a table configures that table. Marked reads an unseparated line as a final row;
// a line after a blank is a paragraph. parseAttrs keeps bare flags and key=value options in one syntax, so later options
// such as widths= do not need a second parser.
function tableOptions(tokens) {
  for (let k = 0; k < tokens.length; k++) {
    const token = tokens[k];
    if (token.type === 'table') {
      const row = token.rows.at(-1);
      const rowOption = row?.[0]?.text.trim().match(TABLE_ATTR);
      const rowMatch = rowOption && row.length > 1 && row.slice(1).every((cell) => !cell.text.trim()) && rowOption;
      const nextIndex = tokens.findIndex((candidate, index) => index > k && candidate.type !== 'space');
      const next = tokens[nextIndex];
      const paragraphMatch = next?.type === 'paragraph' && next.text.trim().match(TABLE_ATTR);
      const match = rowMatch || paragraphMatch;
      if (match) {
        const options = parseAttrs(match[1]);
        if (['sort', 'filter'].some((flag) => options[flag] === true)) {
          token.raaTable = options;
          if (rowMatch) token.rows.pop();
          else tokens.splice(nextIndex, 1);
        } else {
          note(match[0], 'unrecognized table option; use {table sort}, {table filter}, or {table sort filter}');
        }
      } else if (rowOption && !['sort', 'filter'].some((flag) => parseAttrs(rowOption[1])[flag] === true)) {
        note(rowOption[0], 'unrecognized table option; use {table sort}, {table filter}, or {table sort filter}');
      }
    } else if (token.type === 'list') {
      token.items.forEach((item) => tableOptions(item.tokens));
    } else if (token.type === 'blockquote') {
      tableOptions(token.tokens);
    }
  }
  return tokens;
}

// The token passes of md() and mdInline(). codeSpans() runs them too, so it sees the tokens the page renders.
const blockPass = (tokens) => filterBlocks(tableOptions(tokens), { lex: (source) => tableOptions(marked.lexer(source)), note });
const inlinePass = (tokens) => filterInline(tokens, note);
marked.use({ hooks: { processAllTokens: blockPass } });
inline.use({ hooks: { processAllTokens: inlinePass } });
marked.use({ extensions: [{
  name: 'table',
  renderer(token) {
    if (!tableInteractive || !token.raaTable) return false;
    const flags = ['sort', 'filter'].filter((flag) => token.raaTable[flag] === true);
    if (!flags.length) return false;
    const table = this.parser.renderer.table(token).replace('<table>', `<table data-raa-table="${flags.join(' ')}">`);
    if (!token.raaTable.filter) return table;
    const label = esc(tableUi?.filter ?? 'Filter table');
    return `<div class="raa-table-controls" hidden><label class="raa-table-filter"><span>${label}</span><input type="search" data-raa-table-filter aria-label="${label}"></label></div>${table}`;
  },
}] });
const math = mathExtension({ enabled: () => mathOn, note: (at, message) => sink?.push({ at, message, math: true }) });
marked.use(math);
inline.use(math);
const reportIssue = (at, syntax, message) => sink?.push({ at, message, syntax, example: REPORT_EXAMPLES[syntax] });
const tags = reportTag(() => reportsOn, reportIssue);
marked.use(tags);
inline.use(tags);
marked.use({
  tokenizer: { table(src) { return reportsOn ? tableWithTags.call(this, src) : false; } },
  renderer: {
    listitem(item) { return reportsOn ? taskItem(item, this.parser, inline.defaults, mdInline, reportIssue) : false; },
    tablecell(cell) { return reportsOn ? riskCell(cell, mdInline, tableUi, reportIssue) : false; },
  },
});

const STATUS = {
  ok: { cls: 'ok', icon: '✓' },
  no: { cls: 'no', icon: '✗' },
  warn: { cls: 'warn', icon: '!' },
};
const STATUS_ALIAS = { '✓': 'ok', '✔': 'ok', '✗': 'no', '✘': 'no', '⚠': 'warn' };

export function statusHtml(word, label = '') {
  const kind = STATUS[STATUS_ALIAS[word] ?? word];
  if (!kind) return null;
  const text = label.trim();
  return `<span class="raa-status raa-status--${kind.cls}"><span class="raa-status-icon" aria-hidden="true">${kind.icon}</span>${text ? `<span class="raa-status-text">${text}</span>` : ''}</span>`;
}

// A paragraph that holds only an image becomes a figure; the alt text is its caption.
const IMAGE_ONLY = /<p>\s*(<img\b[^>]*>)\s*<\/p>/g;

// The status word must open the cell; the label after it may hold inline HTML (code, em, strong, a) but never crosses a cell boundary.
const CELL_STATUS = /<td([^>]*)>\s*(ok|no|warn|✓|✔|✗|✘|⚠)(?:\s+((?:(?!<\/?td\b)[\s\S])*?))?\s*<\/td>/g;

function figure(img) {
  const alt = img.match(/\salt="([^"]*)"/)?.[1];
  return `<figure class="raa-figure">${img}${alt ? `<figcaption>${alt}</figcaption>` : ''}</figure>`;
}

function decorate(html) {
  return html
    .replace(/<table data-raa-table=/g, '<div class="raa-table-wrap"><table data-raa-table=')
    .replace(/<table>/g, '<div class="raa-table-wrap"><table>')
    .replace(/<\/table>/g, '</table></div>')
    .replace(IMAGE_ONLY, (_, img) => figure(img))
    .replace(CELL_STATUS, (_, attrs, word, label = '') => `<td${attrs}>${statusHtml(word, label)}</td>`);
}

// CommonMark takes a space in a link destination only inside <…>, so marked would leave ![alt](a b.png) as text. Wrap such a destination; code spans are skipped.
// A destination may hold balanced (…) such as "Screenshot (1).png".
const SPACED_IMAGE = /(`[^`\n]*`)|(!\[[^\]\n]*\]\()\s*((?:[^()<>"\n]|\([^()<>"\n]*\))*?)(\s+"[^"\n]*")?\s*\)/g;

function wrapSpacedImages(text) {
  return text.replace(SPACED_IMAGE, (whole, code, head, dest, title = '') => (code || !/\s/.test(dest) ? whole : `${head}<${dest}>${title})`));
}

export function md(text, { ui, interactive = true } = {}) {
  const outerUi = tableUi;
  const outerInteractive = tableInteractive;
  tableUi = ui?.table;
  tableInteractive = interactive;
  try {
    return decorate(marked.parse(wrapSpacedImages(String(text ?? ''))));
  } finally {
    tableUi = outerUi;
    tableInteractive = outerInteractive;
  }
}

// Every inline code span the page shows, in source order: [{ text, line }], line being the 0-based line of the span in text. Code blocks
// hold no spans, and image alt text shows as plain text, so neither gives one.
// The lexer and token passes are those of md(), or of mdInline() with inline: true, so a span here is a span on the page. The notes
// those passes make are dropped: they belong to the render, not to this read.
// Each token is found by its raw text inside its parent's part of the source, after the sibling before it. So a span's text that
// also stands in a link title, a link destination or alt text earlier in the source cannot take its place. A token whose raw text
// is not in the source as written (lines of a quote, without the >) leaves its children to search the rest of its parent's part.
// Spans are located in the same wrapped text the lexer reads; wrapping adds no line, so the line counts in text too.
export function codeSpans(text, { inline: inlineField = false } = {}) {
  const spans = [];
  scanTokens(text, inlineField, (token, offset, lineAt) => {
    if (token.type === 'codespan') spans.push({ text: token.text, line: lineAt(offset) });
  });
  return spans;
}

// Locations of recognized report syntax for errors. Only used when rendering produced errors, so successful renders do not lex twice.
export function reportSyntaxLocations(text) {
  const locations = new Map();
  const add = (kind, raw, line) => {
    const key = `${kind}: ${raw}`;
    if (locations.has(key)) locations.get(key).push(line);
    else locations.set(key, [line]);
  };
  scanTokens(text, false, (token, offset, lineAt) => {
    if (token.type === 'raaReportTag' && token.invalid) add('tag', token.raw, lineAt(offset));
    if (token.type === 'list_item' && token.task) add('task', token.raw.split('\n')[0].trim(), lineAt(offset));
  }, (cell, line) => {
    if (!cell.header && cell.text.startsWith('risk:')) add('risk', cell.text, line);
  });
  return locations;
}

function scanTokens(text, inlineField, onToken, onCell) {
  const source = wrapSpacedImages(String(text ?? ''));
  const lineAt = (index) => source.slice(0, index).split('\n').length - 1;
  // { at, length } of the earliest place of raw in source[from, to), or null. A table cell drops the \\ of an escaped pipe before it is
  // lexed, so a raw text with a | is looked for with the pipes escaped too.
  const find = (raw, from, to) => {
    const places = (raw.includes('|') ? [raw, raw.replaceAll('|', '\\|')] : [raw])
      .map((written) => ({ at: source.indexOf(written, from), length: written.length }))
      .filter(({ at, length }) => at >= 0 && at + length <= to);
    return places.sort((a, b) => a.at - b.at)[0] ?? null;
  };
  // Walks tokens inside source[from, to) and returns where the last one found ends.
  const walk = (tokens, from, to) => {
    let cursor = from;
    for (const token of Array.isArray(tokens) ? tokens : []) {
      const found = token.raw ? find(token.raw, cursor, to) : null;
      const start = found ? found.at : cursor;
      const end = found ? found.at + found.length : to;
      let inner = start;
      onToken(token, start, lineAt);
      if (token.type !== 'image' && token.type !== 'codespan') {
        inner = walk(token.tokens, inner, end);
        inner = walk(token.items, inner, end);
        for (const row of [token.header, ...(token.rows ?? [])]) {
          for (const cell of Array.isArray(row) ? row : []) {
            if (onCell) onCell(cell, lineAt(find(cell.text, inner, end)?.at ?? inner));
            inner = walk(cell.tokens, inner, end);
          }
        }
      }
      cursor = found ? end : Math.max(cursor, inner);
    }
    return cursor;
  };
  const outer = sink;
  sink = null;
  try {
    walk(inlineField ? inlinePass(Lexer.lexInline(source, inline.defaults)) : blockPass(marked.lexer(source)), 0, source.length);
  } finally {
    sink = outer;
  }
}

export function mdInline(text) {
  return inline.parseInline(wrapSpacedImages(String(text ?? '')));
}
