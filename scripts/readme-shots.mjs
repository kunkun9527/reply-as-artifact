// Regenerate every README PNG: node scripts/readme-shots.mjs
// Use Node 22+ and an installed Chrome (AM_CHROME selects the executable).
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { openPage } from '../src/chrome.js';
import { renderDoc } from '../src/render.js';
import { renderVideo } from '../src/video/render.js';

const root = fileURLToPath(new URL('..', import.meta.url));
const output = join(root, 'docs/images');
const work = mkdtempSync(join(tmpdir(), 'am-readme-shots-'));
const images = new Map();
const draftPath = (file) => join(root, file);
const source = (file) => readFileSync(draftPath(file), 'utf8');
const rect = (width, height) => ({ x: 0, y: 0, width, height, scale: 1 });
const settled = 'new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))';

async function withPage(file, html, width, height, visit) {
  const path = join(work, file);
  writeFileSync(path, html);
  const player = await openPage(pathToFileURL(path).href, {
    width, height, deviceScaleFactor: 1, scriptError: 'README screenshot error',
  });
  try {
    await player.evaluate('document.fonts.ready');
    await visit(player);
  } finally {
    await player.close();
  }
}

async function capture(player, name, clip) {
  await player.evaluate(settled);
  const { data } = await player.page('Page.captureScreenshot', {
    format: 'png', captureBeyondViewport: true, clip,
  });
  const png = Buffer.from(data, 'base64');
  if (png.byteLength > 300_000) throw new Error(`${name}.png exceeds 300 KB`);
  images.set(`readme-${name}.png`, png);
}

async function pageShots(file, suffix) {
  for (const mode of ['light', 'dark']) {
    const { html } = renderDoc(source(file), { theme: 'claude', template: 'doc', mode }, {},
      { baseDir: dirname(draftPath(file)) });
    const name = `page-${mode}${suffix}`;
    await withPage(`${name}.html`, html, 1120, 920, async (page) => {
      // End after the complete first panel, before any part of the next heading.
      const height = await page.evaluate(`(() => {
        const [first, next] = document.querySelectorAll('.am-panel');
        const diagram = first.querySelector('.am-diagram > svg[role="img"]');
        const box = diagram.getBoundingClientRect();
        if (box.height < 80) throw new Error("Hero diagram is not laid out");
        const firstBottom = Math.ceil(box.bottom);
        const nextTop = Math.floor(next.getBoundingClientRect().top);
        if (firstBottom >= nextTop) throw new Error("Hero diagram crosses the next panel");
        return Math.min(firstBottom + 30, nextTop - 1);
      })()`);
      await capture(page, name, rect(1120, height));
    });
  }
}

const gallery = {
  stats: ['.am-stats'],
  tabs: ['.am-tabs'],
  fold: ['.am-fold[open]'],
  compare: ['.am-compare'],
  review: ['[data-am-review]'],
  tasks: ['ul:has(.am-task)', 'p:has(.am-tag)'],
  chart: ['.am-chart'],
  diagram: ['figure.am-diagram:not(.am-chart):not(.am-compare figure)'],
  diff: ['.am-codeblock--diff'],
  table: ['.am-table-wrap'],
};

async function galleryShots() {
  const file = 'docs/fork/samples/all-components.md';
  const { html } = renderDoc(source(file), { theme: 'claude', mode: 'light' });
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

async function videoShots(file, suffix) {
  const { html } = await renderVideo(source(file), { overrides: { theme: 'claude', mode: 'light' } });
  await withPage(`video${suffix}.html`, html, 1920, 1080, async (player) => {
    const sceneTime = await player.evaluate(`(() => {
      window.__amv.exportMode();
      const { start, end } = JSON.parse(document.querySelector('#amv-data').textContent)
        .segments[1].beats.find(beat => beat.focus);
      return start + Math.min(1, (end - start) / 2);
    })()`);
    for (const [name, time] of [['title', 1], ['sequence', sceneTime]]) {
      await player.evaluate(`render(${time})`);
      // The stage stays 1920×1080 exactly as in video/export.js. Scale only the PNG.
      await capture(player, `video-${name}${suffix}`, { ...rect(1920, 1080), scale: 0.625 });
    }
  });
}

try {
  await pageShots('examples/tcp.en.md', '');
  await pageShots('examples/tcp.md', '-zh');
  await galleryShots();
  await videoShots('examples/video-tcp.en.md', '');
  await videoShots('examples/video-tcp.md', '-zh');
  const bytes = [...images.values()].reduce((n, png) => n + png.byteLength, 0);
  if (bytes > 3_000_000) throw new Error('README PNGs exceed 3 MB in total');
  mkdirSync(output, { recursive: true });
  for (const [name, png] of images) {
    writeFileSync(join(output, name), png);
    console.log(`${name}: ${png.byteLength} bytes`);
  }
  console.log(`${images.size} screenshots; ${bytes} bytes`);
} finally {
  rmSync(work, { recursive: true, force: true });
}
