// Markdown report syntax. Reuses GFM's list and table tokens so code, ordinary list items and existing status cells remain Markdown.
import { Lexer, Tokenizer } from 'marked';
import { esc } from './svg/text.js';

export const REPORT_EXAMPLES = Object.freeze({
  task: '- [ ] Run the test suite | Devon | Mar 21',
  tag: 'Backend [[Ready|ok]]',
  risk: '| Change | Risk |\n| --- | --- |\n| Cache | risk:low |',
});

const TAG = /^\[\[([^\[\]\n]*)\]\](?![\[(\]])/;
const TAG_TONES = new Set(['ok', 'warn', 'err', 'accent']);
const RISK_LEVELS = { low: 'Low', med: 'Medium', high: 'High' };
const TASK_MARKER = /^\[[ xX]\](?:\s+|$)/;

export function reportTag(enabled, invalid) {
  return {
    extensions: [{
      name: 'raaReportTag',
      level: 'inline',
      start(src) { if (enabled()) return src.indexOf('[['); },
      tokenizer(src) {
        if (!enabled() || this.lexer.state.inLink) return;
        const match = TAG.exec(src);
        if (!match) return;
        const parts = match[1].split('|').map((s) => s.trim());
        const [label, tone] = parts;
        if (!label || parts.length > 2 || (parts.length === 2 && !TAG_TONES.has(tone))) {
          return { type: 'raaReportTag', raw: match[0], label: match[0], invalid: true };
        }
        return { type: 'raaReportTag', raw: match[0], label, tone };
      },
      renderer({ label, tone, invalid: bad }) {
        if (bad) {
          invalid(label, 'tag', 'a tag needs text and can use only ok, warn, err, or accent as a color');
          return esc(label);
        }
        return `<span class="raa-tag${tone ? ` raa-tag--${tone}` : ''}">${esc(label)}</span>`;
      },
    }],
  };
}

// Marked splits cells before it tokenizes inline syntax. Escape the pipes inside a tag just for this tokenization,
// without changing the draft offsets (or requiring the writer to add escapes). This does not touch the rest of the source.
export function tableWithTags(src) {
  const match = this.rules.block.table.exec(src);
  if (!match || !match[0].includes('[[')) return false;
  const insertions = [];
  const rewritten = match[0].replace(/(`+)[^\n]*?\1|(?<!\\)\[\[([^\[\]\n]*)\]\](?![\[(\]])/g, (raw, code, tag, start) => {
    if (code || !tag.includes('|')) return raw;
    return raw.replace(/(?<!\\)\|/g, (_, offset) => {
      insertions.push(start + offset + insertions.length);
      return '\\|';
    });
  });
  if (!insertions.length) return false;
  const table = Tokenizer.prototype.table.call(this, rewritten);
  if (!table) return false;
  const additions = insertions.filter((at) => at < table.raw.length).length;
  table.raw = src.slice(0, table.raw.length - additions);
  return table;
}

function taskFields(text, options) {
  if (!text.includes('|') || text.includes('\n')) return null;
  const parts = [''];
  for (const token of Lexer.lexInline(text, options)) {
    const segments = token.type === 'text' ? token.raw.split(/(?<!\S)\|(?!\S)/) : [token.raw];
    parts[parts.length - 1] += segments[0];
    parts.push(...segments.slice(1));
  }
  return parts.length === 1 ? null : parts.map((s) => s.trim());
}

export function taskItem(item, parser, options, mdInline, invalid) {
  if (!item.task) return false;
  const blocks = [...item.tokens];
  if (blocks[0]?.type === 'checkbox') blocks.shift();
  const body = blocks[0];
  if (!body || !['text', 'paragraph'].includes(body.type) || !body.tokens) return false;
  const desc = body.text.replace(TASK_MARKER, '');
  const fields = taskFields(desc, options);
  if (fields && (fields.length > 3 || fields.some((f) => !f))) {
    invalid(item.raw.split('\n')[0].trim(), 'task', 'a task needs an action and up to two non-empty fields for its owner and due date');
    return false;
  }
  const text = fields ? mdInline(fields[0]) : parser.parseInline(body.tokens.filter(({ type }) => type !== 'checkbox'));
  const metadata = fields ? `<span class="raa-task-meta">${fields.slice(1).map((value, i) => `<span class="raa-task-${i ? 'due' : 'owner'}">${mdInline(value)}</span>`).join('')}</span>` : '';
  return `<li class="raa-task"><div class="raa-task-row"><input class="raa-task-check" type="checkbox" aria-label="${esc(fields?.[0] ?? desc)}"${item.checked ? ' checked' : ''}><span class="raa-task-text">${text}</span>${metadata}</div>${parser.parse(blocks.slice(1))}</li>\n`;
}

export function riskCell(cell, mdInline, tableUi, invalid) {
  if (cell.header || !cell.text.startsWith('risk:')) return false;
  const match = cell.text.match(/^risk:(low|med|high)(?:\s+([\s\S]*))?$/);
  if (!match) {
    invalid(cell.text, 'risk', 'a risk cell must start with risk:low, risk:med, or risk:high');
    return false;
  }
  const [, level, detail] = match;
  const label = esc(tableUi?.risk?.[level] ?? RISK_LEVELS[level]);
  const align = cell.align ? ` align="${cell.align}"` : '';
  return `<td${align}><span class="raa-risk raa-risk--${level}"><span class="raa-risk-dot" aria-hidden="true"></span><span>${label}</span></span>${detail ? ` ${mdInline(detail)}` : ''}</td>\n`;
}
