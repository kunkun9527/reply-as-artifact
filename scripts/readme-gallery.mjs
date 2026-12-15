// Regenerate each README gallery image from its full, runnable Markdown fixture.
// Use Node.js 22+ and Chrome; RAA_CHROME selects the executable.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { openPage } from '../src/chrome.js';

const root = fileURLToPath(new URL('..', import.meta.url));
const cli = join(root, 'skills/reply-as-artifact/scripts/raa.mjs');
const samples = join(root, 'docs/fork/samples/gallery');
const images = join(root, 'docs/images/gallery');
const fixture = (id) => id.replace('/', '-');
const fixtureDir = (locale) => locale === 'zh' ? join(samples, 'zh-CN') : samples;
const readBody = (id, locale) => readFileSync(join(fixtureDir(locale), fixture(id) + '.md'), 'utf8').trim();
const imageName = (id, locale) => fixture(id) + (locale === 'zh' ? '-zh' : '') + '.png';
const imagePath = (id, locale) => 'docs/images/gallery/' + imageName(id, locale);
const readmeFiles = ['README.md', 'README.zh-CN.md'];
const readReadme = (file) => readFileSync(join(root, file), 'utf8');
const catalog = JSON.parse(readFileSync(join(samples, 'catalog.json'), 'utf8'));
const tasks = Object.keys(JSON.parse(readFileSync(join(root, 'scripts/component-syntax.json'), 'utf8')))
  .flatMap((id) => id === 'tasks' ? ['task', 'tag', 'risk'] : [id]).concat('html/svg').sort();
if (JSON.stringify(catalog.map(x => x.id).sort()) !== JSON.stringify(tasks)) throw new Error('README and gallery catalog differ');

const settled = 'new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))';
const chunks = Array.from({ length: Math.ceil(catalog.length / 8) }, (_, i) => catalog.slice(i * 8, (i + 1) * 8));
const syncOnly = process.argv.includes('--sync-readmes');
const checkOnly = process.argv.includes('--check');
const selectedLocale = process.argv.find(arg => arg.startsWith('--locale='))?.slice('--locale='.length);
if (selectedLocale !== undefined && !['en', 'zh'].includes(selectedLocale)) throw new Error('Use --locale=en or --locale=zh');
const locales = selectedLocale === undefined ? ['en', 'zh'] : [selectedLocale];
if (!syncOnly && !checkOnly) {
  mkdirSync(images, { recursive: true });
  const work = mkdtempSync(join(tmpdir(), 'reply-gallery-'));
  try {
    writeFileSync(join(work, 'config.json'), JSON.stringify({ colophon: false, update_check: false }));
    const env = { ...process.env, RAA_HOME: work };
    for (const locale of locales) {
      for (const [group, items] of chunks.entries()) {
        const draft = [`---\ntitle: Reply as Artifact\nlang: ${locale}\n---`,
          ...items.map((entry, i) => `## ${String.fromCharCode(65 + i)} ${entry[locale].title}\n\n${readBody(entry.id, locale)}`)].join('\n\n') + '\n';
        const file = join(work, `gallery-${locale}-${group}.html`);
        // The draft lives beside its fixtures so relative image references resolve as documented.
        const input = join(fixtureDir(locale), `.${basename(work)}-${group}.md`);
        writeFileSync(input, draft, { flag: 'wx' });
        try {
          execFileSync(process.execPath, [cli, 'render', input, '--template', 'doc', '--theme', 'claude',
            '--mode', 'light', '--style', 'off', '--no-open', '-o', file], { cwd: root, env });
        } finally { rmSync(input, { force: true }); }
        const page = await openPage(pathToFileURL(file).href, { width: 1120, height: 900, deviceScaleFactor: 2 });
        try {
          const count = await page.evaluate(`(async () => {
            await document.fonts.ready;
            await Promise.all([...document.querySelectorAll('.raa-panel-body img[src]:not([src=""])')].map(async i => {
              i.loading = 'eager';
              try { await i.decode(); } catch {
                throw new Error('Cannot decode ' + i.getAttribute('data-raa-src') + ' (' + (i.getAttribute('src') || '').slice(0, 35) + ')');
              }
            }));
            for (const el of document.querySelectorAll('nav.raa-toc, .raa-toolbar')) el.style.visibility = 'hidden';
            return document.querySelectorAll('.raa-panel').length;
          })()`);
          if (count !== items.length) throw new Error(`Expected ${items.length} panels; got ${count}`);
          for (const [i, { id }] of items.entries()) {
            const clip = await page.evaluate(`(async () => {
              const panel = document.querySelectorAll('.raa-panel')[${i}];
              panel.scrollIntoView({ block: 'center', behavior: 'instant' });
              await ${settled};
              const r = panel.getBoundingClientRect();
              if (!panel.querySelector('.raa-panel-body')?.textContent.trim() && !panel.querySelector('.raa-panel-body img, .raa-panel-body svg')) {
                throw new Error('Empty panel');
              }
              const x = Math.max(0, Math.floor(r.left + scrollX) - 12);
              const y = Math.max(0, Math.floor(r.top + scrollY) - 10);
              const right = Math.min(document.documentElement.clientWidth, Math.ceil(r.right + scrollX) + 12);
              const bottom = Math.min(document.documentElement.scrollHeight, Math.ceil(r.bottom + scrollY) + 10);
              if (right - x < 200 || bottom - y < 45) throw new Error('Empty crop');
              return { x, y, width: right - x, height: bottom - y, scale: 1 };
            })()`);
            const shot = await page.page('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip });
            const png = Buffer.from(shot.data, 'base64');
            if (png.length < 3_000 || png.length > 300_000) throw new Error(`${id}: unexpected PNG size ${png.length}`);
            writeFileSync(join(root, imagePath(id, locale)), png);
            console.log(`${locale}/${id}: ${png.readUInt32BE(16)} × ${png.readUInt32BE(20)} · ${png.length} bytes`);
          }
        } finally { await page.close(); }
      }
    }
  } finally { rmSync(work, { recursive: true, force: true }); }
}

const marks = /<!-- gallery-table:start -->[\s\S]*?<!-- gallery-table:end -->/g;
for (const [index, file] of readmeFiles.entries()) {
  const zh = index === 1;
  const locale = zh ? 'zh' : 'en';
  if (!locales.includes(locale)) continue;
  const detail = zh ? 'components.zh-CN.md' : 'components.md';
  const gallery = 'docs/fork/samples/gallery/' + detail;
  const copy = JSON.parse(readFileSync(join(samples, 'copy.json'), 'utf8'))[locale];
  const {groups} = copy;
  // GitHub heading anchors: lowercase, drop punctuation, spaces become hyphens.
  const slug = (s) => s.toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, '').replace(/ /g, '-');
  const sizes = groups.map((_, g) => catalog.filter(e => e.group === g).length);
  const groupIndex = groups.map((name, g) => `[${name}](#${slug(name)}) ${sizes[g]}`).join(' · ');
  const table = [copy.intro.replace('{count}', () => String(catalog.length)), '', groupIndex];
  const documentation = [copy.title, copy.back, copy.detailIntro];
  let previousGroup = -1;
  let cards = [];
  const flushGroup = () => {
    if (!cards.length) return;
    table.push('<table>');
    for (let i = 0; i < cards.length; i += 2) {
      table.push('<tr>', cards[i], cards[i + 1] ?? '<td width="50%"></td>', '</tr>');
    }
    table.push('</table>');
    cards = [];
  };
  for (const entry of catalog) {
    if (entry.group !== previousGroup) {
      if (!groups[entry.group]) throw new Error('Unknown gallery group');
      flushGroup();
      table.push('', '### ' + groups[entry.group], '');
      previousGroup = entry.group;
    }
    const {id} = entry;
    const {title, description} = entry[locale];
    const key = fixture(id);
    const dest = gallery + '#' + key.toLowerCase();
    const escape = (s) => s.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
    cards.push(`<td width="50%" valign="top"><strong><a href="${dest}">${escape(title)}</a></strong> · <code>${escape(id)}</code><br><a href="${dest}"><img src="${imagePath(id, locale)}" width="400" alt="${escape(title)}"></a><br>${escape(description)}</td>`);
    const body = readBody(id, locale);
    const fence = '`'.repeat(Math.max(4, ...[...body.matchAll(/`+/g)].map(m => m[0].length + 1)));
    const alt = copy.alt.replace('{title}', () => title);
    documentation.push(`## ${key}`, `**${title}** · ${description}`,
      `![${alt}](../../../images/gallery/${imageName(id, locale)})`,
      copy.source.replace('{key}', () => (zh ? 'zh-CN/' : '') + key),
      `${fence}markdown\n${body}\n${fence}`);
  }
  flushGroup();
  const original = readReadme(file);
  if ([...original.matchAll(marks)].length !== 1) throw new Error(`${file}: expected one gallery marker pair`);
  const updated = original.replace(marks, ['<!-- gallery-table:start -->', '', ...table, '', '<!-- gallery-table:end -->'].join('\n'));
  const detailBody = documentation.join('\n\n') + '\n';
  if (checkOnly && (updated !== original || readFileSync(join(samples, detail), 'utf8') !== detailBody)) {
    throw new Error(`${file}: stale gallery overview or detail guide`);
  }
  if (!checkOnly) {
    writeFileSync(join(root, file), updated);
    writeFileSync(join(samples, detail), detailBody);
  }
}
