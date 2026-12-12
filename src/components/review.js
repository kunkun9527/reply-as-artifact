import { ComponentError, contentLines } from './error.js';
import { esc } from '../svg/text.js';

const TONES = ['blocking', 'nit', 'nice', 'question'];
const BY_PRIORITY = ['blocking', 'question', 'nit', 'nice'];
const ENTRY = /^(\d+)(?:-(\d+))?\s+([A-Za-z]+):\s*(.*)$/;

export const REVIEW_MOVED = 'review: put it immediately after the code or diff block in the same panel';

// Parse each row independently so the CLI can report all bad notes at once. Use the same one-based ranges as hl=.
export function readReview(text, report) {
  const lines = contentLines(text);
  if (!lines.length) report('review: write at least one note');
  return lines.flatMap(({ text: row, line }) => {
    const match = row.match(ENTRY);
    if (!match) {
      report('review: write line or start-end, then severity: note', line);
      return [];
    }
    const [, a, b = a, tone, text] = match;
    const from = Number(a);
    const to = Number(b);
    if (!Number.isSafeInteger(from) || !Number.isSafeInteger(to) || from < 1 || to < from) {
      report('review: use positive line numbers in ascending order', line);
    } else if (!TONES.includes(tone)) {
      report(`review: unknown severity "${tone}"; use ${TONES.join(', ')}`, line);
    } else if (!text.trim()) {
      report('review: write a note after the colon', line);
    } else {
      return [{ from, to, tone, text, line }];
    }
    return [];
  });
}

const lineName = ({ from, to }) => from === to ? String(from) : `${from}-${to}`;

// Prepare rows from the numbers the code renderer actually draws (diff: new-side only). A note can never bridge omitted rows
// or attach to multiple rows with the same line number. Do not iterate over the requested range until its width is bounded by the block.
export function reviewRows(notes, numbers, { report, labels, counts, dir }) {
  const seen = new Map();
  for (const n of numbers) seen.set(n, (seen.get(n) ?? 0) + 1);
  const byLine = new Map();
  const atStart = new Map();
  for (const note of notes) {
    let missing = note.to - note.from >= numbers.length;
    let ambiguous = false;
    for (let n = note.from; !missing && n <= note.to; n++) {
      missing = !seen.has(n);
      ambiguous ||= seen.get(n) > 1;
    }
    if (missing || ambiguous) {
      report(`review: line(s) ${lineName(note)} ${missing ? 'not all numbered in the code or on the new side of the diff' : 'are ambiguous in this diff'}`, note.line);
      continue;
    }
    for (let n = note.from; n <= note.to; n++) {
      const row = byLine.get(n) ?? new Set();
      row.add(note.tone);
      byLine.set(n, row);
    }
    const first = atStart.get(note.from) ?? [];
    first.push(note);
    atStart.set(note.from, first);
    if (counts) counts[note.tone] = (counts[note.tone] ?? 0) + 1;
  }
  return (row, n) => {
    const tone = BY_PRIORITY.find((t) => byLine.get(n)?.has(t));
    const notes = (atStart.get(n) ?? []).map((note) =>
      `<span class="raa-review-note" data-review-tone="${note.tone}" role="note"><span class="raa-review-label">${esc(labels[note.tone] ?? note.tone)} <bdi>${lineName(note)}</bdi></span>${esc(note.text)}</span>`).join('');
    return `<span class="raa-review-row"${tone ? ` data-review-tone="${tone}"` : ''}>${row}${notes ? `<span class="raa-review-notes" dir="${dir ?? 'ltr'}">${notes}</span>` : ''}</span>`;
  };
}

export function reviewSummary(counts, labels = {}) {
  return TONES.filter((tone) => counts[tone]).map((tone) => `${counts[tone]} ${labels[tone] ?? tone}`).join(' · ');
}

const EXAMPLE = '```review\n12 blocking: Re-check the session after refreshing\n13-14 nit: Name the time unit\n```';
const SPECIMEN = `\`\`\`js start=12
refresh(session);
const ttl = 60;
return cache(session, ttl);
\`\`\`
${EXAMPLE}`;

export default {
  name: 'review',
  summary: 'Attach code-review notes to displayed lines',
  pageOnly: true,
  panelOnly: true,
  syntax: `- Put review immediately after a code or diff block in the same panel.
- One note per line: line or first-last, then blocking:, nit:, nice:, or question: and the note.
- Use file lines for src=, start= for pasted snippets (default 1), and new-file lines for a diff with @@ headers or start=.
- A range must include only lines shown in the snippet; notes appear beside their first line, or underneath it in a narrow layout.`,
  example: EXAMPLE,
  specimen: SPECIMEN,
  // A correctly placed block is attached to its code before rendering. An orphan cannot target any other block.
  render() {
    throw new ComponentError(REVIEW_MOVED);
  },
};
