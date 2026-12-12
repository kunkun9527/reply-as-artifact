import { md, mdInline } from '../markdown.js';
import { esc } from '../svg/text.js';
import { previewEnd } from './ask.js';
import { ComponentError, fields } from './error.js';

const PREVIEW = /^(\s+):::([^\s:]+)(?:\s+(.*))?$/;
const POINT = /^([+~-])\s+(.+)$/;
const EMPTY_POINT = /^[+~-]$/;
const PREF = /^\*\s*/;
// A punctuated top-level sentence reads as a description. Indent ambiguous descriptions, or use a title with an explicit tag.
const SENTENCE = /[.!?。！？](?:["'”’）)])?$/u;

export function readCompare(text) {
  const lines = String(text).split('\n');
  const options = [];
  let current;
  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    const trimmed = raw.trim();
    if (!trimmed || trimmed.startsWith('//')) continue;
    const fail = (message) => { throw new ComponentError(`compare: ${message}`, i + 1); };
    const open = raw.match(PREVIEW);
    if (open) {
      if (!current) fail('put a preview under an option');
      if (current.preview) fail('one preview per option');
      const close = previewEnd(lines, i);
      if (close === -1) fail('the preview block is not closed');
      const indent = open[1].length;
      const content = lines.slice(i + 1, close).map((line) => line.slice(Math.min(indent, line.match(/^\s*/)[0].length)));
      current.preview = { lang: open[2].toLowerCase(), args: (open[3] ?? '').trim(), text: content.join('\n'), line: i + 1 };
      i = close;
      continue;
    }
    if (trimmed.startsWith(':::')) fail('indent a preview under its option and close it with a matching :::');
    const point = trimmed.match(POINT);
    if (point || EMPTY_POINT.test(trimmed)) {
      if (!current) fail('write an option title before its points');
      if (!point) fail('write text after the point marker');
      current.parts.push({ kind: point[1], text: point[2] });
      continue;
    }
    const preferred = PREF.test(trimmed);
    const description = !preferred && (/^\s/.test(raw) || (!trimmed.includes('|') && SENTENCE.test(trimmed)));
    if (description) {
      if (!current) fail('start with an option title');
      current.parts.push({ kind: 'description', text: trimmed });
      continue;
    }
    const [title, tag, ...rest] = fields(trimmed.replace(PREF, ''));
    if (!title || tag === '' || rest.length) fail('write a title, optionally followed by | and one non-empty tag');
    current = { title, tag, preferred, line: i + 1, parts: [], preview: null };
    options.push(current);
  }
  if (options.length < 2 || options.length > 4) {
    throw new ComponentError(`compare: write 2 to 4 options, not ${options.length}`, options[4]?.line ?? options[0]?.line ?? 1);
  }
  return options;
}

const POINTS = { '+': ['pro', '✓'], '-': ['con', '✗'], '~': ['neutral', '•'] };

function partsHtml(parts) {
  const chunks = [];
  for (const part of parts) {
    const kind = part.kind === 'description' ? 'description' : 'points';
    if (chunks.at(-1)?.kind !== kind) chunks.push({ kind, items: [] });
    chunks.at(-1).items.push(part);
  }
  return chunks.map(({ kind, items }) => {
    if (kind === 'description') return `<div class="raa-compare-description">${md(items.map((item) => item.text).join('\n'), { interactive: false })}</div>`;
    const list = items.map((item) => {
      const [className, icon] = POINTS[item.kind];
      return `<li class="raa-compare-${className}"><span class="raa-compare-mark" aria-hidden="true">${icon}</span><span>${mdInline(item.text)}</span></li>`;
    });
    return `<ul class="raa-compare-points">${list.join('')}</ul>`;
  }).join('');
}

export default {
  name: 'compare',
  summary: 'Side-by-side options with a recommendation',
  pageOnly: true,
  scalesOwnSvg: true,
  syntax: `\`\`\`compare
Inline debounce
Small diff, but timers can leak.
+ No new hook
- Clear the timer yourself
* Debounce hook | Reusable
+ Shared between views
~ One more import
  :::flow
  Type -> Wait -> Search
  :::
\`\`\`
- Write 2 to 4 options. Each option starts with an unindented title. Optionally add | tag and mark a recommendation with *.
- Write +, -, or ~ and a space for a pro, con, or neutral point. Indent description lines if they could look like titles; unindented sentences ending in punctuation also work.
- An option can have one indented :::language or :::component preview, closed with ::: at the same indent.`,
  example: '\`\`\`compare\nInline debounce\n+ No new hook\n* Debounce hook | Reusable\n+ Shared between views\n\`\`\`',
  render(text, { ui = {}, line = 0, render }) {
    const options = readCompare(text);
    const cards = options.map((option) => {
      const { title, tag, preferred, parts, preview } = option;
      const badge = preferred ? `<span class="raa-compare-recommended">${esc(ui.recommended ?? 'Recommended')}</span>` : '';
      const label = tag ? `<span class="raa-compare-label">${mdInline(tag)}</span>` : '';
      let detail = '';
      if (preview && render) {
        detail = `<div class="raa-compare-preview">${render([{ ...preview, type: 'fence', line: line + preview.line }])}</div>`;
      }
      return `<article class="raa-compare-option${preferred ? ' raa-compare-option--preferred' : ''}"><header><h3>${mdInline(title)}</h3>${badge}${label}</header>${partsHtml(parts)}${detail}</article>`;
    });
    return `<div class="raa-compare" style="--raa-compare-count: ${options.length}">${cards.join('')}</div>`;
  },
};
