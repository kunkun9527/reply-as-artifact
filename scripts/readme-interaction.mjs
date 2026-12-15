import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { openPage } from '../src/chrome.js';
import { renderDoc } from '../src/render.js';

const root = fileURLToPath(new URL('..', import.meta.url));
const work = mkdtempSync(join(tmpdir(), 'raa-readme-interaction-'));
const images = join(root, 'docs/images');
const ffmpeg = (args) => execFileSync(process.env.RAA_FFMPEG || 'ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...args]);
let number = 0;
async function capture(html, width, height, callback) {
  const path = join(work, 'page.html');
  writeFileSync(path, html);
  const player = await openPage(pathToFileURL(path).href, { width, height, deviceScaleFactor: 1 });
  try {
    await player.evaluate('document.fonts.ready');
    await callback(player, async () => {
      await player.evaluate('new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))');
      const { data } = await player.page('Page.captureScreenshot', { format: 'png' });
      const filename = `frame-${number++}.png`;
      writeFileSync(join(work, filename), Buffer.from(data, 'base64'));
      return filename;
    });
  } finally {
    await player.close();
  }
}
function gif(name, frames) {
  const list = join(work, 'frames.txt');
  writeFileSync(list, frames.map(([frame, duration]) => `file '${frame}'\nduration ${duration}\n`).join('') + `file '${frames.at(-1)[0]}'\n`);
  const output = join(images, name + '.gif');
  ffmpeg(['-f', 'concat', '-safe', '0', '-i', list, '-filter_complex', 'fps=8,split[x][y];[x]palettegen=max_colors=96[p];[y][p]paletteuse=dither=bayer', '-loop', '0', output]);
  if (statSync(output).size > 1_000_000) throw new Error(`${name}: exceeds 1 MB`);
}
function videoExcerpt(suffix) {
  const input = join(root, 'docs/readme-media', 'artifact-tour' + suffix + '.mp4');
  const output = join(images, 'readme-video-preview' + suffix + '.gif');
  ffmpeg(['-ss', '6', '-i', input, '-t', '6', '-filter_complex',
    'fps=8,scale=760:-1:flags=lanczos,split[x][y];[x]palettegen=max_colors=96[p];[y][p]paletteuse=dither=bayer',
    '-loop', '0', output]);
  if (statSync(output).size > 1_000_000) throw new Error('Video excerpt exceeds 1 MB');
}
if (process.argv.includes('--video-only')) {
  for (const suffix of ['', '-zh']) videoExcerpt(suffix);
  rmSync(work, { recursive: true, force: true });
  process.exit(0);
}
const examples = {
  en: { suffix: '', headline: 'Checkout pilot', topic: 'Refund latency', ask: 'Should we expand the pilot?\n* Hold at 5% | Check refunds tomorrow.\n- Expand to 10% | Only after the gate clears.', labels: ['Your question', 'Text answer', 'Paste this reply into your agent'], prompt: 'Show the rollout options in an interactive page.', note: 'Check refunds again tomorrow.', plain: 'Keep the pilot at 5%. Check refunds tomorrow before expanding.' },
  zh: { suffix: '-zh', headline: '结账试点', topic: '退款延迟', ask: '要扩大试点吗？\n* 维持 5% | 明天再检查退款。\n- 扩大到 10% | 仅当门槛全部通过。', labels: ['你的提问', '纯文字答复', '将这份回复粘贴给 Agent'], prompt: '请用可交互页面展示发布选项。', note: '明天再看一次退款。', plain: '先维持 5% 试点。明天核对退款再扩大。' }, // lang-ok: localized README media
};
const render = (draft, theme = 'claude') => renderDoc(draft, { theme, mode: 'light' }, {}, { colophon: false }).html;
const plainPage = (label, text) => `<!doctype html><meta charset="utf-8">
<style>
body { margin: 0; height: 100vh; display: grid; place-items: center; background: #f5f2e9; color: #23221e; font: 24px/1.5 system-ui; }
main { box-sizing: border-box; width: 88%; padding: 36px; background: #fff; border: 1px solid #e0d8cb; border-radius: 18px; }
strong { display: block; margin-bottom: 18px; color: #a7401a; font: 650 16px/1.4 system-ui; }
p { white-space: pre-line; margin: 0; font-size: ${text.length > 100 ? 17 : 24}px; }
</style><main><strong>${label}</strong><p>${text.replaceAll('&', '&amp;').replaceAll('<', '&lt;')}</p></main>`;
try {
  for (const [language, copy] of Object.entries(examples)) {
    const draft = ['---', 'lang: ' + language, '---', '# ' + copy.headline, '', '## ' + copy.topic, '', '```ask cards', copy.ask, '```'].join('\n');
    let reply;
    const frames = [];
    const themeFrames = [];
    await capture(plainPage(copy.labels[0], copy.prompt), 760, 498, async (_, shot) => frames.push([await shot(), 1.3]));
    await capture(render(draft), 760, 498, async (p, shot) => {
      const io = (source) => p.evaluate(source);
      frames.push([await shot(), 1.3]);
      await io(`document.querySelector('.raa-ask input').click()`);
      frames.push([await shot(), 1.25]);
      await io(`(() => {
        document.querySelector('.raa-comment-btn').click();
        const box = document.querySelector('.raa-comment textarea');
        box.value = ${JSON.stringify(copy.note)};
        box.dispatchEvent(new Event('input', { bubbles: true }));
      })()`);
      frames.push([await shot(), 1.25]);
      await io(`document.querySelector('[data-raa="reply"]').click()`);
      if (!await io(`document.querySelector('dialog.raa-reply textarea').value.includes(${JSON.stringify(copy.note)})`)) throw new Error('Reply did not capture the note');
      reply = await io(`document.querySelector('dialog.raa-reply textarea').value`);
      frames.push([await shot(), 1.8]);
    });
    await capture(plainPage(copy.labels[2], reply), 760, 498, async (_, shot) => frames.push([await shot(), 1.9]));
    gif('readme-workflow' + copy.suffix, frames);
    gif('readme-reply' + copy.suffix, frames.slice(2));
    videoExcerpt(copy.suffix);
    for (const theme of ['claude', 'blueprint', 'shadcn', 'paper']) {
      await capture(render(draft, theme), 720, 400, async (_, shot) => themeFrames.push(await shot()));
    }
    const sheet = `<!doctype html><meta charset="utf-8"><style>body{margin:0;display:grid;grid-template-columns:repeat(2,720px);gap:8px;background:#e0e4ed}img{display:block}</style>` +
      themeFrames.map((frame) => `<img src="${frame}" width="720" height="400">`).join('');
    await capture(sheet, 1448, 808, async (_, shot) => writeFileSync(join(images, 'theme-sheet' + copy.suffix + '.png'), readFileSync(join(work, await shot()))));
    await capture(plainPage(copy.labels[1], copy.plain), 760, 498, async (_, shot) => writeFileSync(join(images, 'plain-answer' + copy.suffix + '.png'), readFileSync(join(work, await shot()))));
  }
} finally {
  rmSync(work, { recursive: true, force: true });
}
