// Replace one ## panel in the source draft. page.js readPage recovers the source from the page; the CLI writes back over the original path.

import { parseDoc, hasExplicitPanelId } from './parse.js';

const OUTLINE_ROWS = 32;
const OUTLINE_TITLE_CHARS = 72;
const ATTR_BLOCK = /\s*\{([^{}]*)\}\s*$/;

export class PatchError extends Error {
  constructor(message) {
    super(message);
    this.name = 'PatchError';
  }
}

export function normalizePanelQuery(query) {
  let q = String(query ?? '').trim();
  if (q.startsWith('##')) q = q.replace(/^##\s*/, '');
  q = q.replace(ATTR_BLOCK, '').trim();
  return q;
}

function panelKeys(panel) {
  const title = panel.title.trim();
  const id = String(panel.id || '').trim();
  const keys = new Set([title]);
  if (id) {
    keys.add(id);
    if (title) keys.add(`${id} ${title}`);
  }
  return keys;
}

export function findPanel(doc, query) {
  const q = normalizePanelQuery(query);
  if (!q) throw new PatchError('Missing the --panel title');
  const matches = doc.panels.filter((p) => panelKeys(p).has(q));
  if (matches.length === 0) throw new PatchError(`No panel titled "${query}"`);
  if (matches.length > 1) throw new PatchError(`The title "${query}" matches more than one panel`);
  return matches[0];
}

function asSinglePanelMarkdown(replacement) {
  const text = String(replacement).replace(/\r\n?/g, '\n');
  if (!text.trim()) throw new PatchError('The new panel draft is empty');
  const looksLikeHeading = /^\s*##\s+/.test(text);
  const doc = parseDoc(looksLikeHeading ? text : `## _\n${text}`);
  if (doc.panels.length !== 1) throw new PatchError('The new panel draft must contain exactly one ## panel');
  return { text, looksLikeHeading };
}

function panelRange(doc, query) {
  const panel = findPanel(doc, query);
  const next = doc.panels[doc.panels.indexOf(panel) + 1];
  return { start: panel.line - 1, end: next ? next.line - 1 : undefined };
}

// An outline contains only panel labels. A long title cannot take over the response or introduce terminal control codes.
export function outlinePanels(source, options) {
  const { panels } = parseDoc(source, options);
  if (!panels.length) return 'No ## panels.';
  const listed = panels.slice(0, OUTLINE_ROWS);
  const rows = listed.map((panel) => {
    const clean = panel.title.replace(/[\p{Cc}\p{Zl}\p{Zp}\u202a-\u202e\u2066-\u2069]/gu, ' ');
    const chars = [...clean];
    const title = chars.length > OUTLINE_TITLE_CHARS ? chars.slice(0, OUTLINE_TITLE_CHARS).join('') + '…' : clean;
    return `${panel.id}${hasExplicitPanelId(panel) ? '' : '*'}  ${title}`;
  });
  if (listed.length < panels.length) rows.push(`… ${panels.length - listed.length} more panels`);
  if (listed.some((panel) => !hasExplicitPanelId(panel))) rows.push('* automatic ID');
  return rows.join('\n');
}

// Scan separators in the original text, not normalized or reconstructed Markdown. The parser's line numbering
// uses the same CRLF/CR/LF boundaries; this preserves fence syntax, whitespace, and the final newline (if any).
export function extractPanel(source, query, options) {
  const { start, end } = panelRange(parseDoc(source, options), query);
  let begin = 0;
  let line = 0;
  for (const separator of source.matchAll(/\r\n|\r|\n/g)) {
    ++line;
    const offset = separator.index + separator[0].length;
    if (line === start) begin = offset;
    if (line === end) return source.slice(begin, offset);
    if (end === undefined && line >= start) break;
  }
  return source.slice(begin);
}

export function replacePanel(source, query, replacement, onReplace) {
  const { start, end } = panelRange(parseDoc(source), query);
  const lines = String(source).replace(/\r\n?/g, '\n').split('\n');

  const { text, looksLikeHeading } = asSinglePanelMarkdown(replacement);
  const section = looksLikeHeading ? text : `${lines[start]}\n${text.replace(/^\n+/, '')}`;
  const newLines = section.replace(/\n$/, '').split('\n');
  onReplace?.({ first: start + 1, last: start + newLines.length });
  return [...lines.slice(0, start), ...newLines, ...lines.slice(end ?? lines.length)].join('\n');
}
