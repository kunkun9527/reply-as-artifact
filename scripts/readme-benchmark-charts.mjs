// Generate localized README charts from the frozen benchmark. No renderer dependencies.
import { readFileSync, writeFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const { samples, summary } = JSON.parse(readFileSync(new URL('bench/results/artifact-2026-12/results.json', root), 'utf8'));
const arms = ['plain', 'upstream', 'current'];
const palette = ['#998675', '#b6704e', '#9a462f'];
const counts = arms.map(arm => {
  const { readTokens, writtenTokens } = summary.allSix[arm];
  const briefs = samples.filter(s => s.group === arm).map(s => s.events.filter(e => e.kind === 'brief').reduce((sum, e) => sum + e.tokens, 0));
  const brief = briefs.reduce((sum, n) => sum + n, 0) / briefs.length;
  return { readTokens, writtenTokens, brief };
});
const costs = counts.map(({ readTokens: r, writtenTokens: w, brief: b }) =>
  [4 * r + 20 * w, 4 * b + 5 * (r - b) + 20 * w, 4 * b + 0.20 * (r - b) + 20 * w].map(n => n / 1e6));
const tokens = counts.map(({ readTokens: r, writtenTokens: w }) => [r, w]);
const fmtTokens = n => n.toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const fmtUsd = n => '$' + n.toFixed(4);
const strings = {
  en: {
    labels: ['Direct HTML', 'answer-me-with-html', 'Reply as Artifact'],
    token: ['What the model reads and writes', 'AVERAGE TOKENS · SIX TASKS · 18 ISOLATED SESSIONS', ['Input', 'Output']],
    cost: ['What it costs per task', 'CLAUDE OPUS 5.5 · STANDARD API · USD ESTIMATE', ['No cache', 'Cache write', 'Follow-up hit']],
  },
  zh: JSON.parse(readFileSync(new URL('docs/images/readme-benchmark.zh-CN.json', root), 'utf8')),
};

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const t = (x, y, str, options = '') => `<text x="${x}" y="${y}" ${options}>${esc(str)}</text>`;
const box = (x, y, w, h, fill, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${extra}/>`;

function chart(locale, kind, values, format, max) {
  const s = strings[locale];
  const [title, subtitle, columns] = s[kind];
  const desc = columns.map((column, col) =>
    `${column}: ${s.labels.map((label, row) => `${label} ${format(values[row][col])}`).join(', ')}`).join('. ');
  const output = [
    '<svg xmlns="http://www.w3.org/2000/svg" width="850" height="408" viewBox="0 0 850 408" role="img" aria-labelledby="title desc">',
    `<title id="title">${esc(title)}</title><desc id="desc">${esc(desc)}</desc>`,
    box(.5, .5, 849, 407, '#f4e7d8', 'rx="24" stroke="#cfb69f"'),
    '<g fill="#392b28" font-family="system-ui, Noto Sans CJK SC, Microsoft YaHei, sans-serif">',
    t(28, 49, title, 'font-size="31" font-weight="700"'),
    t(29, 78, subtitle, 'font-size="15" letter-spacing="1" fill="#6d5144"'),
  ];
  s.labels.forEach((label, i) => {
    const x = 30 + i * 245;
    output.push(box(x, 104, 12, 12, palette[i], 'rx="3"'), t(x + 20, 116, label, 'font-size="17" font-weight="600"'));
  });
  const width = (802 - 8 * (columns.length - 1)) / columns.length;
  const trackWidth = width - 32;
  columns.forEach((label, col) => {
    const x = 24 + col * (width + 8);
    output.push(box(x, 137, width, 249, '#fffaf3', 'rx="15" stroke="#dfcbb8"'));
    output.push(t(x + 16, 169, label, 'font-size="22" font-weight="700"'));
    values.forEach((row, i) => {
      const y = 206 + i * 63;
      const value = row[col];
      output.push(t(x + 16, y, format(value), `font-size="24" font-weight="${i === 2 ? 750 : 550}"`));
      output.push(box(x + 16, y + 10, trackWidth, 9, '#ece0d3', 'rx="4.5"'));
      const w = Math.round(trackWidth * value / max[col] * 100) / 100;
      output.push(box(x + 16, y + 10, w, 9, palette[i], `rx="${Math.min(w / 2, 4.5)}"`));
    });
    output.push(t(x + 16, 369, '0', 'font-size="13" fill="#6d5144"'));
    output.push(t(x + width - 16, 369, format(max[col]), 'font-size="13" fill="#6d5144" text-anchor="end"'));
  });
  return output.concat('</g>', '</svg>', '').join('\n');
}

const check = process.argv.includes('--check');
for (const locale of Object.keys(strings)) {
  const suffix = locale === 'zh' ? '-zh' : '';
  for (const [name, kind, data, format, scale] of [
    ['token-comparison', 'token', tokens, fmtTokens, [9000, 1500]],
    ['api-cost', 'cost', costs, fmtUsd, [.055, .055, .055]],
  ]) {
    const url = new URL(`docs/images/readme-${name}${suffix}.svg`, root);
    const svg = chart(locale, kind, data, format, scale);
    if (check) {
      if (readFileSync(url, 'utf8') !== svg) throw new Error(`Out of date: ${url.pathname}`);
    } else writeFileSync(url, svg);
  }
}
