import { mdInline } from '../markdown.js';
import { esc } from '../svg/text.js';
import { ComponentError, contentLines, fields } from './error.js';

const MAX_CARDS = 6;
const TONES = new Set(['ok', 'warn', 'err']);

export default {
  name: 'stats',
  summary: 'Compact metric cards with optional changes and emphasis',
  syntax: '```stats\n[*]value | label [| note [{ok}|{warn}|{err}]]\n```\nWrite 1–6 cards, one per line. Start a value with * to highlight its card. Notes beginning with + or ↑ are positive; -, − or ↓ are negative. A trailing tone overrides that color.',
  example: '```stats\n14 | PRs merged | +3 this week\n*255ms | Latency | Stable {warn}\n```',
  render(text, { args = '' } = {}) {
    const errors = [];
    const fail = (message, line) => errors.push(new ComponentError(message, line));
    if (args.trim()) fail('stats does not take options on the opening fence', 0);
    const lines = contentLines(text);
    if (!lines.length) fail('stats needs at least one value | label line', 0);
    if (lines.length > MAX_CARDS) fail('stats accepts up to six cards', lines[MAX_CARDS].line);
    const cards = [];
    for (const { text: row, line } of lines) {
      const highlighted = row.startsWith('*');
      const cells = fields(highlighted ? row.slice(1) : row);
      const [value, label, rawNote = ''] = cells;
      let note = rawNote;
      if (cells.length < 2 || cells.length > 3 || !value || !label || (cells.length === 3 && !note)) {
        fail('stats needs a value and a label, with an optional non-empty note separated by |', line);
        continue;
      }
      const suffix = note.match(/\s*\{([^{}]+)\}$/);
      const tone = suffix?.[1] ?? (/^[+↑]/u.test(note) ? 'ok' : /^[-−↓]/u.test(note) ? 'err' : '');
      if (suffix) {
        note = note.slice(0, -suffix[0].length).trim();
        if (!TONES.has(tone) || !note) {
          fail('stats note color must be {ok}, {warn}, or {err}, after a non-empty note', line);
          continue;
        }
      }
      cards.push({ value, label, note, tone, highlighted });
    }
    if (errors.length === 1) throw errors[0];
    if (errors.length) throw Object.assign(errors[0], { errors: [...errors] });
    return `<dl class="raa-stats">${cards.map(({ value, label, note, tone, highlighted }) =>
      `<div class="raa-stat${highlighted ? ' raa-stat--highlight' : ''}"><dt class="raa-stat-label">${mdInline(label)}</dt><dd class="raa-stat-value">${esc(value)}</dd>${note ? `<dd class="raa-stat-note${tone ? ` raa-stat-note--${tone}` : ''}">${mdInline(note)}</dd>` : ''}</div>`).join('')}</dl>`;
  },
};
