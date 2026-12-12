// CLI only: normalize exact spellings and numeric separators before rendering. The library renderer and raa lint keep their diagnostics.
import { Lexer } from 'marked';
import { parseDocLoose, ParseError } from './parse.js';
import { contentLines, ComponentError } from './components/error.js';
import { parseChart, parseOptions } from './components/chart.js';
import { resolveLanguage } from './language.js';
import { isJapanese } from './svg/text.js';
import { EN_WORDS } from './lint/wordlist.en.js';
import { ZH_PLAIN_FIX } from './lint/wordlist.zh.js';

const english = Object.freeze(['utilize', 'utilise']);
const { from: chinese, to: chineseFix } = ZH_PLAIN_FIX;
const grouped = /^[+-]?\d{1,3}(?:,\d{3})+(?:\.\d+)?$/;
const num = (cell) => cell.replace(/^(\s*)([+-]?\d{1,3}(?:,\d{3})+(?:\.\d+)?)(\s*)$/, (_, a, digits, b) => a + digits.replaceAll(',', '') + b);

export const AUTOFIX_HELP = `Automatic corrections in raa render and page raa patch:
- Drop thousands commas from chart data cells, limits values and limits, and bare numeric stats values. Only groups of exactly three digits after a comma qualify (1,234.5 → 1234.5). Labels, series names, notes and ambiguous comma spellings stay as written.
- In plain prose with STE enabled: ${english.join(' / ')} → use (English; letter case kept) and ${chinese} → ${chineseFix} (Chinese). No edits inside code, math, quotations or Markdown markup.
- Each edit prints fixed: L<line> <old text> → <new text>. The page embeds the corrected draft without rewriting the input file. Other errors and warnings still need the author.`;

export function autofixPageDraft(source, { defaults, choices, style, previousLanguage, range } = {}) {
  // The fast path also keeps all unaffected draft bytes, including CRLF and BOM.
  if (!/(?:\d,\d|utili[sz]e)/i.test(source) && !source.includes(chinese)) return { source, fixes: [] };
  let doc;
  try {
    ({ doc } = parseDocLoose(source, { defaults, choices }));
  } catch (error) {
    if (!(error instanceof ParseError)) throw error;
    // Let the normal renderer report the original structural error.
    return { source, fixes: [] };
  }
  const chunks = source.split(/(\r\n|\n|\r)/);
  const fixes = [];
  const apply = (line, before, replacement, column) => {
    if (range && (line < range.first || line > range.last)) return;
    const i = (line - 1) * 2;
    const original = chunks[i];
    const bom = i === 0 && original.startsWith('\uFEFF') ? '\uFEFF' : '';
    if (original.slice(bom.length) !== before) return;
    chunks[i] = bom + replacement;
    fixes.push(...column);
  };
  const language = resolveLanguage({ declared: doc.meta.lang, previous: previousLanguage, text: source });
  const base = language.tag.split('-')[0];
  const active = (style ?? doc.meta.style) !== 'off' && ['en', 'zh', 'ja'].includes(base);
  const allowChinese = (!language.declared || base === 'zh') && base !== 'ja';
  for (const block of [...doc.intro, ...doc.panels.flatMap((panel) => panel.blocks)]) {
    if (block.type === 'fence') {
      for (const row of numberRows(block)) apply(block.line + row.line, row.raw, row.replacement, row.fixes);
    } else if (active) {
      for (const row of proseRows(block, allowChinese)) apply(row.line, row.raw, row.replacement, row.fixes);
    }
  }
  return { source: chunks.join(''), fixes };
}

function numberRows(block) {
  if (!['chart', 'stats', 'limits'].includes(block.lang) || !/\d,\d/.test(block.text)) return [];
  const rows = contentLines(block.text).map(({ raw, text, line }) => {
    const cells = raw.split('|');
    const fixes = [];
    const note = (a, b) => fixes.push({ line: block.line + line, before: a.trim(), after: b.trim() });
    const normalize = (s) => {
      const fixed = num(s);
      if (block.lang === 'limits' && !Number.isFinite(Number(fixed))) return s;
      if (fixed !== s) note(s, fixed);
      return fixed;
    };
    if (block.lang === 'chart') {
      if (cells.length >= 2) for (let i = 1; i < cells.length; i++) cells[i] = normalize(cells[i]);
    } else if (block.lang === 'limits' && cells.length >= 2) {
      const parts = cells[1].split('/');
      if (parts.length <= 2 && parts.every((s) => /^(?:max\s+)?-?(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d+)?$/i.test(s.trim()))) {
        cells[1] = parts.map((s) => s.replace(/^(\s*(?:max\s+)?)(.*)$/i, (_, prefix, value) => prefix + normalize(value))).join('/');
      }
    } else if (block.lang === 'stats' && (cells.length === 2 || cells.length === 3)) {
      cells[0] = cells[0].replace(/^(\s*\*?)(.*)$/, (_, prefix, value) => prefix + normalize(value));
    }
    return { raw, text, line, replacement: cells.join('|'), fixes };
  });
  if (block.lang === 'chart' && rows[0]?.fixes.length) {
    // All non-numeric first-row cells are legal series names. Preserve that interpretation whenever the body supports it.
    try {
      const { type } = parseOptions(block.args);
      const candidates = rows.map((row) => row.replacement);
      try {
        parseChart([rows[0].raw, ...candidates.slice(1)].join('\n'), type);
        rows[0].fixes = [];
      } catch (error) {
        if (!(error instanceof ComponentError)) throw error;
        // Only accept a first-row reinterpretation if all its value cells actually look like numbers and the repaired chart is valid.
        const fields = rows[0].text.split('|').slice(1).map((s) => s.trim());
        if (!fields.every((s) => grouped.test(s) || /^[+-]?\d+(?:\.\d+)?$/.test(s))) rows[0].fixes = [];
        else parseChart(candidates.join('\n'), type);
      }
    } catch (error) {
      if (!(error instanceof ComponentError)) throw error;
      rows[0].fixes = [];
    }
  }
  return rows.filter((row) => row.fixes.length);
}

const prosePattern = new RegExp(`(?<![\\p{L}\\p{M}\\p{N}_.-])(?:${english.join('|')})(?![\\p{L}\\p{M}\\p{N}_-])|${chinese}`, 'giu');

function* proseRows(block, allowChinese) {
  if (!/utili[sz]e/i.test(block.text) && !block.text.includes(chinese)) return;
  let offset = 0;
  let line = block.line;
  for (const token of Lexer.lex(block.text)) {
    if (!block.text.startsWith(token.raw, offset)) return; // no reliable source offsets after lexer normalization
    offset += token.raw.length;
    if (token.type !== 'paragraph' || !token.tokens.every((part) => part.type === 'text')) {
      line += token.raw.split('\n').length - 1;
      continue;
    }
    const lines = token.raw.split('\n');
    // Do not guess at literals: quotes, paths/URLs, inline markup, custom draft syntax, HTML and TeX are left alone.
    if (!/["'“”‘’「」『』«»„<>\[\]`~*_$|\\/@{}=]/u.test(token.raw)) {
      for (const [index, raw] of lines.entries()) {
        const sourceLine = line + index;
        const fixes = [];
        const replacement = raw.replace(prosePattern, (before, position) => {
          let after;
          if (before === chinese) {
            if (!allowChinese || isJapanese(raw)) return before;
            after = chineseFix;
          } else {
            const lower = before.toLowerCase();
            after = EN_WORDS[lower];
            if (before === lower.toUpperCase()) after = after.toUpperCase();
            else if (before === lower[0].toUpperCase() + lower.slice(1)) after = after[0].toUpperCase() + after.slice(1);
            else if (before !== lower) return before;
            if (/^(?:\.\w|\()/.test(raw.slice(position + before.length))) return before; // e.g. a file name or a call
          }
          fixes.push({ line: sourceLine, before, after });
          return after;
        });
        if (fixes.length) yield { line: sourceLine, raw, replacement, fixes };
      }
    }
    line += lines.length - 1;
  }
}
