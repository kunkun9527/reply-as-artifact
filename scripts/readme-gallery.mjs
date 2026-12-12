// Regenerate each README gallery image from its full, runnable Markdown fixture.
// Use Node.js 22+ and Chrome; AM_CHROME selects the executable.
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { openPage } from '../src/chrome.js';
import { loadMath } from '../src/math-load.js';
import { renderDoc } from '../src/render.js';

const root = fileURLToPath(new URL('..', import.meta.url));
const samples = join(root, 'docs/fork/samples/gallery');
const images = join(root, 'docs/images/gallery');
const fixture = (id) => id.replace('/', '-');
const readBody = (id) => readFileSync(join(samples, fixture(id) + '.md'), 'utf8').trim();
const imagePath = (id) => 'docs/images/gallery/' + fixture(id) + '.png';
const readmeFiles = ['README.md', 'README.zh-CN.md'];
const readReadme = (file) => readFileSync(join(root, file), 'utf8');
const catalog = JSON.parse(readFileSync(join(samples, 'catalog.json'), 'utf8'));
const entries = catalog.map(({id, en}) => ({ label: en.title, id }));
const tasks = Object.keys(JSON.parse(readFileSync(join(root, 'scripts/component-syntax.json'), 'utf8')))
  .flatMap((id) => id === 'tasks' ? ['task', 'tag', 'risk'] : [id]).concat('html/svg').sort();
if (JSON.stringify(entries.map(x => x.id).sort()) !== JSON.stringify(tasks)) throw new Error('README and gallery catalog differ');

const settled = 'new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))';
const chunks = Array.from({ length: Math.ceil(entries.length / 8) }, (_, i) => entries.slice(i * 8, (i + 1) * 8));
const syncOnly = process.argv.includes('--sync-readmes');
const checkOnly = process.argv.includes('--check');
if (!syncOnly && !checkOnly) {
  mkdirSync(images, { recursive: true });
  const work = mkdtempSync(join(tmpdir(), 'reply-gallery-'));
  try {
    for (const [group, items] of chunks.entries()) {
      const draft = ['---\ntitle: Reply as Artifact component gallery\n---',
        ...items.map(({ label, id }, i) => `## ${String.fromCharCode(65 + i)} ${label}\n\n${readBody(id)}`)].join('\n\n') + '\n';
      await loadMath(draft);
      const { html, warnings } = renderDoc(draft, { template: 'doc', theme: 'claude', mode: 'light', style: 'off' }, {},
        { baseDir: samples, codeDir: root, colophon: false });
      if (warnings.length) throw new Error(JSON.stringify(warnings));
      const file = join(work, `gallery-${group}.html`);
      writeFileSync(file, html);
      const page = await openPage(pathToFileURL(file).href, { width: 1120, height: 900, deviceScaleFactor: 2 });
      try {
        const count = await page.evaluate(`(async () => {
          await document.fonts.ready;
          await Promise.all([...document.querySelectorAll('.am-panel-body img[src]:not([src=""])')].map(async i => {
            i.loading = 'eager';
            try { await i.decode(); } catch {
              throw new Error('Cannot decode ' + i.getAttribute('data-am-src') + ' (' + (i.getAttribute('src') || '').slice(0, 35) + ')');
            }
          }));
          for (const el of document.querySelectorAll('nav.am-toc, .am-toolbar')) el.style.visibility = 'hidden';
          return document.querySelectorAll('.am-panel').length;
        })()`);
        if (count !== items.length) throw new Error(`Expected ${items.length} panels; got ${count}`);
        for (const [i, { id }] of items.entries()) {
          const clip = await page.evaluate(`(async () => {
            const panel = document.querySelectorAll('.am-panel')[${i}];
            panel.scrollIntoView({ block: 'center', behavior: 'instant' });
            await ${settled};
            const r = panel.getBoundingClientRect();
            if (!panel.querySelector('.am-panel-body')?.textContent.trim() && !panel.querySelector('.am-panel-body img, .am-panel-body svg')) {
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
          writeFileSync(join(root, imagePath(id)), png);
          console.log(`${id}: ${png.readUInt32BE(16)} × ${png.readUInt32BE(20)} · ${png.length} bytes`);
        }
      } finally { await page.close(); }
    }
  } finally { rmSync(work, { recursive: true, force: true }); }
}

const marks = /<!-- gallery-table:start -->[\s\S]*?<!-- gallery-table:end -->/g;
for (const [index, file] of readmeFiles.entries()) {
  const zh = index === 1;
  const locale = zh ? 'zh' : 'en';
  const detail = zh ? 'components.zh-CN.md' : 'components.md';
  const gallery = 'docs/fork/samples/gallery/' + detail;
  const table = [
    zh ? '点击缩略图或组件名，查看高清渲染图、用法说明和完整 Markdown。' : 'Select an image or component name to see the full-size render, usage notes, and exact Markdown.',
  ];
  const documentation = [
    zh ? '# 组件用法与示例' : '# Component guide and examples',
    zh ? '[返回 README 组件画廊](../../../../README.zh-CN.md#组件画廊)' : '[Back to the README gallery](../../../../README.md#component-gallery)',
    zh ? '这里的截图全部由对应的 Markdown 实际渲染。点“原始 Markdown”可以打开完整夹具。' : 'Every screenshot on this page was rendered from its matching Markdown. The source link opens the exact fixture.',
  ];
  let previousGroup = -1;
  const groups = zh ? ['数据与决策', '系统与流程', '代码与证据', '阅读与跟进']
    : ['Evidence and decisions', 'Systems and time', 'Code and evidence', 'Reading and follow-through'];
  for (const entry of catalog) {
    if (entry.group !== previousGroup) {
      if (!groups[entry.group]) throw new Error('Unknown gallery group');
      table.push('', '### ' + groups[entry.group], '',
        zh ? '| 预览 | 组件 | 用来做什么 |' : '| Preview | Component | What it does |', '| :--- | :--- | :--- |');
      previousGroup = entry.group;
    }
    const {id} = entry;
    const {title, description} = entry[locale];
    const key = fixture(id);
    const dest = gallery + '#' + key.toLowerCase();
    const escape = (s) => s.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
    table.push(`| <a href="${dest}"><img src="${imagePath(id)}" width="168" alt="${escape(title)}"></a> | [**${title}**](${dest}) · \`${id}\` | ${description.replaceAll('|','\\|')} |`);
    const body = readBody(id);
    const fence = '`'.repeat(Math.max(4, ...[...body.matchAll(/`+/g)].map(m => m[0].length + 1)));
    const alt = zh ? `${title}的实际渲染效果` : `Rendered example: ${title}`;
    documentation.push(`## ${key}`, `**${title}** · ${description}`,
      `![${alt}](../../../images/gallery/${key}.png)`,
      zh ? `**Markdown 草稿** · [原始文件](${key}.md)` : `**Markdown draft** · [Source file](${key}.md)`,
      `${fence}markdown\n${body}\n${fence}`);
  }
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
