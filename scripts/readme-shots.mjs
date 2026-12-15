// Regenerate every README PNG: node scripts/readme-shots.mjs
// Use Node 22+ and an installed Chrome (RAA_CHROME selects the executable).
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { openPage } from '../src/chrome.js';

const root = fileURLToPath(new URL('..', import.meta.url));
const cli = join(root, 'skills/reply-as-artifact/scripts/raa.mjs');
const output = join(root, 'docs/images');
const work = mkdtempSync(join(tmpdir(), 'raa-readme-shots-'));
const images = new Map();
const siteImages = new Map();
// docs/images/themes/: every built-in page theme in light and dark, for the Themes section of the README.
const themeImages = new Map();
const themes = ['claude', 'blueprint', 'shadcn', 'paper'];
const draftPath = (file) => join(root, file);
const env = { ...process.env, RAA_HOME: work };
function render(command, input, output, ...options) {
  const path = join(work, output);
  execFileSync(process.execPath, [cli, command, draftPath(input), ...options, '--no-open', '-o', path],
    { cwd: root, env });
  return readFileSync(path, 'utf8');
}
const rect = (width, height) => ({ x: 0, y: 0, width, height, scale: 1 });
const settled = 'new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))';

async function withPage(file, html, width, height, visit, deviceScaleFactor = 2) {
  const path = join(work, file);
  writeFileSync(path, html);
  const player = await openPage(pathToFileURL(path).href, {
    width, height, deviceScaleFactor, scriptError: 'README screenshot error',
  });
  try {
    await player.evaluate('document.fonts.ready');
    await visit(player);
  } finally {
    await player.close();
  }
}

async function capture(player, name, clip, target = images) {
  await player.evaluate(settled);
  const { data } = await player.page('Page.captureScreenshot', {
    format: 'png', captureBeyondViewport: true, clip,
  });
  const png = Buffer.from(data, 'base64');
  const budget = target === siteImages ? 750_000 : 300_000;
  if (png.byteLength > budget) throw new Error(`${name}.png exceeds ${budget} bytes`);
  target.set(`${target === images ? 'readme-' : ''}${name}.png`, png);
}

async function themeShots(file, suffix) {
  for (const theme of themes) for (const mode of ['light', 'dark']) {
    const name = `${theme}-${mode}${suffix}`;
    const html = render('render', file, `${name}.html`, '--template', 'doc', '--theme', theme, '--mode', mode);
    await withPage(`${name}.html`, html, 1120, 920, async (page) => {
      // End after the complete first panel, before any part of the next heading.
      const clip = await page.evaluate(`(() => {
        const [first, next] = document.querySelectorAll('.raa-panel');
        for (const chrome of document.querySelectorAll('nav.raa-toc, .raa-toolbar')) {
          chrome.style.visibility = 'hidden';
        }
        const diagram = first.querySelector('.raa-diagram > svg[role="img"]');
        const box = diagram.getBoundingClientRect();
        if (box.height < 80) throw new Error("Hero diagram is not laid out");
        const firstBottom = Math.ceil(box.bottom);
        const nextTop = Math.floor(next.getBoundingClientRect().top);
        if (firstBottom >= nextTop) throw new Error("Hero diagram crosses the next panel");
        // Omit viewport gutters and the fixed toolbar; retain the page title and the complete panel.
        const panel = first.getBoundingClientRect();
        const x = Math.max(0, Math.floor(panel.left) - 28);
        const right = Math.min(innerWidth, Math.ceil(panel.right) + 28);
        const y = Math.max(0, Math.floor(document.querySelector(".raa-head h1").getBoundingClientRect().top) - 12);
        const bottom = Math.min(firstBottom + 30, nextTop - 1);
        return { x, y, width: right - x, height: bottom - y, scale: 1 };
      })()`);
      await capture(page, name, clip, themeImages);
    });
  }
}

const gallery = {
  stats: ['.raa-stats'],
  tabs: ['.raa-tabs'],
  fold: ['.raa-fold[open]'],
  compare: ['.raa-compare'],
  review: ['[data-raa-review]'],
  tasks: ['ul:has(.raa-task)', 'p:has(.raa-tag)'],
  chart: ['.raa-chart'],
  diagram: ['figure.raa-diagram:not(.raa-chart):not(.raa-compare figure)'],
  diff: ['.raa-codeblock--diff'],
  table: ['.raa-table-wrap'],
};

async function galleryShots() {
  const file = 'docs/fork/samples/all-components.md';
  const html = render('render', file, 'gallery.html', '--theme', 'claude', '--mode', 'light');
  await withPage('gallery.html', html, 1120, 900, async (player) => {
    for (const [name, selectors] of Object.entries(gallery)) {
      const clip = await player.evaluate(`(async () => {
        const nodes = ${JSON.stringify(selectors)}.map(selector => {
          const node = document.querySelector(selector);
          if (!node) throw new Error("Missing gallery element: " + selector);
          return node;
        });
        nodes[0].scrollIntoView({block:"center", behavior:"instant"});
        await ${settled};
        const boxes = nodes.map(node => node.getBoundingClientRect());
        const x = Math.max(0, Math.floor(Math.min(...boxes.map(r => r.left)) + scrollX));
        const y = Math.max(0, Math.floor(Math.min(...boxes.map(r => r.top)) + scrollY));
        const right = Math.min(document.documentElement.clientWidth, Math.ceil(Math.max(...boxes.map(r => r.right)) + scrollX));
        const bottom = Math.ceil(Math.max(...boxes.map(r => r.bottom)) + scrollY);
        if (right <= x || bottom <= y) throw new Error("Empty gallery crop");
        return { x, y, width: right - x, height: bottom - y, scale: 1 };
      })()`);
      await capture(player, name, clip);
    }
  });
}

// The highlight strip under the README demo is itself a stats component.
async function highlightShots() {
  for (const [suffix, file] of [['', 'docs/fork/samples/readme-highlights.en.md'], ['-zh', 'docs/fork/samples/readme-highlights.md']]) {
    for (const mode of ['light', 'dark']) {
      const name = `highlights-${mode}${suffix}`;
      const html = render('render', file, `${name}.html`, '--template', 'doc', '--theme', 'claude', '--mode', mode);
      await withPage(`${name}.html`, html, 1120, 600, async (player) => {
        const clip = await player.evaluate(`(() => {
          const box = document.querySelector('.raa-stats').getBoundingClientRect();
          if (box.height < 40) throw new Error('Highlight cards are not laid out');
          const pad = 12;
          return { x: Math.floor(box.left - pad), y: Math.floor(box.top + scrollY - pad),
            width: Math.ceil(box.width + 2 * pad), height: Math.ceil(box.height + 2 * pad), scale: 1 };
        })()`);
        await capture(player, name, clip);
      });
    }
  }
}

async function videoShots(file, suffix) {
  const html = render('video', file, `video${suffix}.html`, '--theme', 'claude', '--mode', 'light', '--voice', 'off');
  await withPage(`video${suffix}.html`, html, 1920, 1080, async (player) => {
    const sceneTime = await player.evaluate(`(() => {
      window.__amv.exportMode();
      const { start, end } = JSON.parse(document.querySelector('#amv-data').textContent)
        .segments[1].beats.find(beat => beat.focus);
      return start + Math.min(1, (end - start) / 2);
    })()`);
    for (const [name, time] of [['title', 1], ['sequence', sceneTime]]) {
      await player.evaluate(`render(${time})`);
      // Capture the unscaled stage at the same resolution as video/export.js.
      await capture(player, `video-${name}${suffix}`, rect(1920, 1080));
    }
  }, 1);
}

// Legacy site screenshots still have canonical Markdown sources. Keep their themes
// and uses while regenerating their actual page content through the same bundle.
async function sitePageShots() {
  for (const [file, name, mode] of [
    ['examples/tcp.en.md', 'tcp-en', 'light'],
    ['examples/tcp.md', 'tcp', 'light'],
    ['examples/tcp.en.md', 'tcp-en-dark', 'dark'],
    ['examples/ste100.md', 'ste100', 'light'],
  ]) {
    const html = render('render', file, `site-${name}.html`, '--theme', 'blueprint', '--mode', mode);
    await withPage(`site-${name}.html`, html, 1120, 800, async (player) => {
      const height = await player.evaluate('document.documentElement.scrollHeight');
      await capture(player, name, rect(1120, height), siteImages);
    }, 1.5);
  }
}

async function siteVideoSheet(file, lang) {
  const html = render('video', file, `site-video-${lang}.html`, '--theme', 'blueprint', '--mode', 'light', '--voice', 'off');
  const frames = [];
  await withPage(`site-video-${lang}.html`, html, 1920, 1080, async (player) => {
    const times = await player.evaluate(`(() => {
      window.__amv.exportMode();
      return JSON.parse(document.querySelector('#amv-data').textContent).segments.map(segment => {
        const beat = segment.beats.find(beat => beat.focus) || segment.beats.at(-1);
        return beat ? beat.start + Math.min(1, (beat.end - beat.start) / 2) : segment.start + 1;
      });
    })()`);
    if (times.length !== 4) throw new Error('Expected a title and three video scenes');
    for (const time of times) {
      await player.evaluate(`render(${time})`);
      await player.evaluate(settled);
      const { data } = await player.page('Page.captureScreenshot', { format: 'png', clip: rect(1920, 1080) });
      frames.push(data);
    }
  }, 1);
  const width = 1600;
  const height = 902;
  const sheet = `<!doctype html><meta charset="utf-8"><style>
    body { margin: 0; background: #fff; display: grid; grid-template-columns: 795px 795px; gap: 10px; }
    img { display: block; width: 795px; height: 447px; }
  </style>` + frames.map(data => `<img src="data:image/png;base64,${data}">`).join('');
  await withPage(`site-sheet-${lang}.html`, sheet, width, height, async (player) => {
    await player.evaluate('Promise.all([...document.images].map(image => image.decode()))');
    await capture(player, 'video-' + lang, rect(width, height), siteImages);
  }, 1);
}

try {
  writeFileSync(join(work, 'config.json'), JSON.stringify({ colophon: false, update_check: false }));
  await themeShots('examples/tcp.en.md', '');
  await themeShots('examples/tcp.md', '-zh');
  await galleryShots();
  await highlightShots();
  await videoShots('examples/video-tcp.en.md', '');
  await videoShots('examples/video-tcp.md', '-zh');
  await sitePageShots();
  await siteVideoSheet('examples/video-tcp.en.md', 'en');
  await siteVideoSheet('examples/video-tcp.md', 'zh');
  const bytes = [...images.values()].reduce((n, png) => n + png.byteLength, 0);
  if (bytes > 3_000_000) throw new Error('README PNGs exceed 3 MB in total');
  mkdirSync(output, { recursive: true });
  for (const [name, png] of [...images, ...siteImages]) {
    writeFileSync(join(output, name), png);
    console.log(`${name}: ${png.byteLength} bytes`);
  }
  mkdirSync(join(output, 'themes'), { recursive: true });
  for (const [name, png] of themeImages) {
    writeFileSync(join(output, 'themes', name), png);
    console.log(`themes/${name}: ${png.byteLength} bytes`);
  }
  console.log(`${images.size} README and ${siteImages.size} site screenshots; ${bytes} README bytes`);
} finally {
  rmSync(work, { recursive: true, force: true });
}
