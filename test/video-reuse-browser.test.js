import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { hasCommand } from '../src/sys.js';
import { exportMp4, findChrome } from '../src/video/export.js';
import { renderVideo } from '../src/video/render.js';

const SKIP = process.env.RAA_E2E !== '1' || !findChrome() || !hasCommand('ffmpeg') || typeof WebSocket === 'undefined';
const draft = (component) => [
  '---', 'title: Moving diagram', 'lang: en', '---', '> First.',
  '## A handoff', component,
  '> [Client] asks, and waits for a reply.',
].join('\n');

function decoded(path) {
  return execFileSync('ffmpeg', ['-v', 'error', '-i', path, '-map', '0:v:0', '-f', 'framemd5', '-'], { encoding: 'utf8' });
}

test('e2e: reuse preserves decoded frames through focus, packet motion, and caption changes', { skip: SKIP, timeout: 75000 }, async () => {
  const dir = await mkdtemp(join(tmpdir(), 'raa-mp4-motion-'));
  try {
    const path = join(dir, 'source.html');
    const oracle = join(dir, 'oracle.mp4');
    const reuse = join(dir, 'reuse.mp4');
    const rendered = await renderVideo(draft('```flow LR\nClient -> Server: ask\n```'), { narrationRate: 2 });
    await writeFile(path, rendered.html);
    const slow = await exportMp4(path, oracle, { rendered, env: { ...process.env, RAA_DISABLE_MP4_FRAME_REUSE: '1' } });
    const fast = await exportMp4(path, reuse, { rendered, env: { ...process.env, RAA_DISABLE_MP4_FRAME_REUSE: '0' } });
    assert.equal(slow.frames, fast.frames);
    assert.equal(slow.duration, fast.duration);
    assert.equal(slow.reused, 0);
    assert.equal(fast.frames, fast.captured + fast.reused);
    assert.ok(fast.reused > 0 && fast.captured > 0, 'non-empty static and dynamic sections');
    const md5 = decoded(oracle);
    const distinct = new Set(md5.split('\n').filter(l => l && !l.startsWith('#')).map(l => l.split(',').at(-1).trim()));
    assert.ok(distinct.size > 10, 'fixture contains visibly different frames');
    assert.equal(decoded(reuse), md5);
    assert.deepEqual(await readFile(reuse), await readFile(oracle), 'exact MP4 bytes, not a perceptual comparison');
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('e2e: unreviewed raw HTML always uses normal captures', { skip: SKIP, timeout: 45000 }, async () => {
  const dir = await mkdtemp(join(tmpdir(), 'raa-mp4-unsafe-'));
  try {
    const path = join(dir, 'source.html');
    const rendered = await renderVideo(draft('```html\n<p id="raw">A local styled fragment.</p>\n```'), { narrationRate: 4 });
    assert.match(rendered.html, /id="raw"/);
    await writeFile(path, rendered.html);
    const run = await exportMp4(path, join(dir, 'out.mp4'), { rendered, env: { ...process.env, RAA_DISABLE_MP4_FRAME_REUSE: '0' } });
    assert.equal(run.reused, 0);
    assert.equal(run.captured, run.frames);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});


test('e2e: changed output bytes never inherit the original render proof', { skip: SKIP, timeout: 45000 }, async () => {
  const dir = await mkdtemp(join(tmpdir(), 'raa-mp4-changed-'));
  try {
    const path = join(dir, 'source.html');
    const rendered = await renderVideo('---\ntitle: Still\n---\n## Scene\n> Notes.\n', { narrationRate: 4 });
    await writeFile(path, rendered.html + '\n<!-- Any post-render modification invalidates proof. -->');
    const run = await exportMp4(path, join(dir, 'out.mp4'), { rendered, env: { ...process.env, RAA_DISABLE_MP4_FRAME_REUSE: '0' } });
    assert.equal(run.reused, 0);
    assert.equal(run.captured, run.frames);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
