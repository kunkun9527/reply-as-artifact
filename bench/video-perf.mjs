import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import { performance } from 'node:perf_hooks';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';

const [baseline, candidate, output, fpsText = '30', ...files] = process.argv.slice(2);
const fps = Number(fpsText);
const examples = files.length ? files : [
  'examples/video-tcp.en.md', 'examples/video-tcp.md',
  'examples/video-artifact-tour.en.md', 'examples/video-artifact-tour.md',
];
if (!baseline || !candidate || !output || !Number.isInteger(fps) || fps < 1 || fps > 30)
  throw new Error('Usage: node bench/video-perf.mjs BEFORE AFTER NEW_OUTPUT_DIR [FPS=30] [EXAMPLE ...]');
const testModes = new Set((process.env.RAA_PERF_MODES ?? 'mp4,webm').split(','));
if ([...testModes].some(ext => ext && ext !== 'mp4' && ext !== 'webm')) throw new Error('RAA_PERF_MODES must contain mp4 and/or webm, or be empty for HTML only');
await mkdir(output);
const roots = { base: baseline, next: candidate };
const load = async (root, file) => import(pathToFileURL(resolve(root, file)).href);
const api = Object.fromEntries(await Promise.all(Object.entries(roots).map(async ([key, root]) => [
  key, { ...(await load(root, 'src/video/render.js')), ...(await load(root, 'src/video/export.js')) },
])));
const time = async (run) => { const t = performance.now(); const result = await run(); return { ms: performance.now() - t, result }; };
const rows = [];
const orders = [['base', 'next'], ['next', 'base'], ['base', 'next']];
for (const input of examples) {
  const draft = await readFile(resolve(baseline, input), 'utf8');
  assert.equal(await readFile(resolve(candidate, input), 'utf8'), draft);
  for (const [round, order] of orders.entries()) {
    for (const arm of order) {
      const tool = api[arm];
      const run = resolve(output, `${input.replaceAll('/', '-')}-${round + 1}-${arm}`);
      const { ms: renderMs, result: { html, duration } } = await time(() => tool.renderVideo(draft));
      let page = html;
      if (fps !== 30) {
        // Change only the serialized player data in the temporary measurement page; keep both checked-out trees untouched.
        const data = /(<script type="application\/json" id="amv-data">.*?)"fps":30/s;
        page = html.replace(data, `$1"fps":${fps}`);
        assert.notEqual(page, html, 'benchmark-only fps override located in player JSON');
      }
      await writeFile(`${run}.html`, page);
      const row = { input, round: round + 1, arm, renderMs, pageBytes: Buffer.byteLength(html), duration, fps };
      for (const ext of testModes) {
        if (!ext) continue;
        const path = `${run}.${ext}`;
        const { ms, result } = await time(() => (ext === 'mp4' ? tool.exportMp4 : tool.exportWebm)(`${run}.html`, path));
        assert.equal(result.frames, Math.ceil(duration * fps));
        row[ext] = { ms, frames: result.frames, size: (await stat(path)).size, codec: result.codec };
        console.error(JSON.stringify({ input, round: round + 1, arm, ext, ms, frames: result.frames }));
      }
      rows.push(row);
      await writeFile(resolve(output, 'raw.json'), JSON.stringify(rows, null, 2) + '\n');
    }
  }
}
const median = (xs) => xs.sort((a, b) => a - b)[Math.floor(xs.length / 2)];
const summary = Object.fromEntries(examples.map(input => [input, Object.fromEntries(Object.keys(roots).map(arm => {
  const subset = rows.filter(row => row.input === input && row.arm === arm);
  return [arm, {
    fps, pageBytes: median(subset.map(r => r.pageBytes)), duration: subset[0].duration,
    renderMs: median(subset.map(r => r.renderMs)),
    ...Object.fromEntries([...testModes].filter(Boolean).map(ext => [ext, { ms: median(subset.map(r => r[ext].ms)), frames: subset[0][ext].frames, codec: subset[0][ext].codec }])),
  }];
}))]));
await writeFile(resolve(output, 'summary.json'), JSON.stringify(summary, null, 2) + '\n');
console.log(JSON.stringify(summary, null, 2));
