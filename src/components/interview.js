import { FALLBACK } from '../languages/registry.js';
import { esc } from '../svg/text.js';
import { ComponentError, contentLines, fields } from './error.js';

// A follow-up references an earlier row of this block, not a mutable page-wide ID.
export function readInterview(text) {
  const rows = [];
  for (const { text: source, line } of contentLines(text)) {
    const match = /^(?:if ([1-9]\d*)=([^:|]+):\s*)?(multi|rank|rate|text)\s+(.+)$/.exec(source);
    if (!match) throw new ComponentError('interview: write multi, rank, rate or text before each question', line);
    const [, index, raw, kind, body] = match;
    const [question, ...choices] = fields(body);
    const options = kind === 'multi' || kind === 'rank';
    if (!question || (options ? choices.length < 2 : choices.length) ||
        choices.includes('') || new Set(choices).size !== choices.length) {
      throw new ComponentError('interview: multi and rank take at least two distinct options; rate and text take none', line);
    }
    const when = raw?.trim();
    const parent = index ? rows[Number(index) - 1] : null;
    if (index && (!parent || !when || (parent.kind !== 'text' && !parent.choices.includes(when)))) {
      throw new ComponentError('interview: if needs an earlier question number and a valid answer', line);
    }
    rows.push({ kind, question, choices: kind === 'rate' ? ['1', '2', '3', '4', '5'] : choices, index, when });
  }
  if (!rows.length) throw new ComponentError('interview: add a question', 1);
  return rows;
}

export default {
  name: 'interview',
  summary: 'Collect answers and follow-up questions in Reply',
  pageOnly: true,
  pageOnlyReason: 'a video cannot take answers',
  panelOnly: true,
  syntax: 'One question per line. multi or rank: separate choices with |. rate: 1 to 5. text: short answer. Prefix a follow-up with if N=answer: (1-based question in this block; first place for rank).',
  example: '```interview\nmulti Ship? | Web | API\nif 1=API: text Which endpoint?\nrank First? | Cost | Speed\nrate Ease?\n```',
  render(text, { uid, ui }) {
    const rows = readInterview(text);
    return '<div class="raa-interview">' + rows.map(({ kind, question, choices, index, when }) => {
      const id = uid();
      const rule = index ? ' data-prev="' + index + '" data-equals="' + esc(when) + '" hidden' : '';
      const answers = choices.map((choice) => {
        const value = esc(choice);
        if (kind === 'rank') return '<button type="button" class="raa-btn" aria-pressed="false" value="' + value + '"><b></b>' + value + '</button>';
        return '<label><input type="' + (kind === 'rate' ? 'radio' : 'checkbox') + '" name="' + id + '" value="' + value + '"> ' + value + '</label>';
      }).join('');
      const hint = kind === 'rank' ? '<small>' + esc(ui?.reply?.rankHint ?? FALLBACK.ui.reply.rankHint) + '</small>' : '';
      const field = '<input type="text" autocomplete="off" maxlength="500" aria-label="' + esc(question) + '">';
      return '<fieldset data-kind="' + kind + '"' + rule + '><legend>' + esc(question) + '</legend>' + hint + '<div>' + (answers || field) + '</div></fieldset>';
    }).join('') + '</div>';
  },
};
