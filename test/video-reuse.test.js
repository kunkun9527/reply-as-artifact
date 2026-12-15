import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { main } from '../src/cli.js';
import { renderVideo } from '../src/video/render.js';
import { BUILTIN } from '../src/themes/registry.js';
import { createMp4FrameCache, installMp4PoseReader, markMp4Reuse, mp4BlocksHaveStaticResources, mp4ReuseSource } from '../src/video/mp4-reuse.js';

const a = () => Buffer.from([0xff, 0xd8, 1, 0xff, 0xd9]);
const b = () => Buffer.from([0xff, 0xd8, 2, 0xff, 0xd9]);

// Model the export loop: every unsuccessful get makes a legitimate screenshot and records it.
const run = (cache, same, shots, fallback = a) => {
  const reused = cache.get(same);
  if (reused !== null) return { reused: true, bytes: reused };
  shots.count++;
  const bytes = fallback();
  cache.set(same, bytes);
  return { reused: false, bytes };
};

test('MP4 reuse: paint hint alone cannot skip the first or confirmation screenshot', () => {
  const cache = createMp4FrameCache();
  const count = { count: 0 };
  for (const expected of [false, false, true, true]) {
    const frame = run(cache, true, count);
    assert.equal(frame.reused, expected);
    assert.deepEqual(frame.bytes, a());
  }
  assert.equal(count.count, 2);
});

test('MP4 reuse: absent, malformed and changing hints are screenshot-only and break the run', () => {
  for (const malformed of [undefined, null, false, 1, 'true', {}, [], { same: true }]) {
    const cache = createMp4FrameCache();
    const count = { count: 0 };
    run(cache, false, count);
    run(cache, true, count);
    assert.equal(run(cache, true, count).reused, true);
    const change = run(cache, malformed, count, b);
    assert.equal(change.reused, false);
    assert.deepEqual(change.bytes, b());
    assert.equal(run(cache, true, count, b).reused, false);
    assert.deepEqual(run(cache, true, count, b), { reused: true, bytes: b() });
  }
});

test('MP4 reuse: compositor disagreement supersedes an equal hint', () => {
  const cache = createMp4FrameCache();
  const count = { count: 0 };
  assert.equal(run(cache, false, count).reused, false);
  assert.deepEqual(run(cache, true, count, b), { reused: false, bytes: b() });
  assert.equal(run(cache, true, count, b).reused, false);
  assert.deepEqual(run(cache, true, count, b), { reused: true, bytes: b() });
  assert.equal(count.count, 3);
});

test('MP4 reuse: unknown callers, lookalike results and explicitly ineligible pages are not trusted', () => {
  for (const result of [undefined, null, 0, {}, { html: '<html></html>' }]) {
    assert.equal(Boolean(mp4ReuseSource(result)), false);
  }
  const result = { html: '<html></html>' };
  markMp4Reuse(result, false);
  assert.equal(Boolean(mp4ReuseSource(result)), false);
});

test('MP4 proof binds the exact original generated HTML, not a mutable property or clone', () => {
  const result = markMp4Reuse({ html: '<html>original</html>' }, true);
  const clone = { ...result };
  result.html = '<html>edited</html>';
  assert.equal(mp4ReuseSource(result), '<html>original</html>');
  assert.equal(mp4ReuseSource(clone), undefined);
});

test('MP4 proof rejects unknown blocks, HTML and dynamic resources', () => {
  const eligible = (block) => mp4BlocksHaveStaticResources({ intro: [], scenes: [{ blocks: [block] }] });
  assert.equal(eligible({ type: 'fence', lang: 'sequence', text: 'A -> B: Ready' }), true);
  for (const block of [
    { type: 'fence', lang: 'unreviewed', text: 'unknown' },
    { type: 'md', text: '![dynamic image](input.gif)' },
    { type: 'md', text: '<video controls></video>' },
  ]) assert.equal(eligible(block), false);
});

test('MP4 proof rejects unavailable fonts and dynamic page elements; render failures still throw', (t) => {
  const root = { hasAttribute: () => true, getAttribute: () => null, dataset: {} };
  const stage = { getBoundingClientRect: () => ({ x: 0, y: 0, width: 1920, height: 1080 }), isConnected: true,
    querySelector: () => null, outerHTML: '<main>first pose</main>' };
  const fonts = { status: 'loading', addEventListener() {} };
  const document = { documentElement: root, fonts, querySelector: () => stage, querySelectorAll: () => [{}, {}],
    getAnimations: () => [], head: {} };
  const window = { addEventListener() {}, matchMedia: () => ({ matches: false }), render() {} };
  const getComputedStyle = () => ({ display: 'none' });
  class MutationObserver { observe() {} takeRecords() { return []; } }
  for (const [key, value] of Object.entries({ document, window, getComputedStyle, MutationObserver })) {
    const prior = Object.getOwnPropertyDescriptor(globalThis, key);
    Object.defineProperty(globalThis, key, { configurable: true, writable: true, value });
    t.after(() => prior ? Object.defineProperty(globalThis, key, prior) : delete globalThis[key]);
  }
  assert.equal(installMp4PoseReader(), false);
  fonts.status = 'loaded';
  stage.querySelector = () => ({});
  assert.equal(installMp4PoseReader(), false);
  stage.querySelector = () => null;
  assert.equal(installMp4PoseReader(), true);
  assert.equal(window.__raaMp4Pose(0), false);
  assert.equal(window.__raaMp4Pose(1), true);
  document.getAnimations = () => [{}];
  assert.equal(window.__raaMp4Pose(2), null);
  document.getAnimations = () => [];
  assert.equal(window.__raaMp4Pose(3), false);
  window.render = () => { throw new Error('render failed'); };
  assert.throws(() => window.__raaMp4Pose(4), /render failed/);
  window.render = () => {};
  fonts.status = 'loading';
  assert.equal(window.__raaMp4Pose(5), null);
  fonts.status = 'loaded';
  assert.equal(window.__raaMp4Pose(6), null, 'unknown resource change stays invalid for the export');
});


test('video rendering marks the stock result and does not trust an identically named copied theme', async () => {
  const draft = '---\ntitle: Still frames\n---\n## Scene\nA safe scene.\n> The scene is shown.\n';
  const stock = await renderVideo(draft);
  assert.equal(mp4ReuseSource(stock), stock.html);
  const lookalike = await renderVideo(draft, { themes: {
    ...BUILTIN, embedFor: (name, scope) => BUILTIN.embedFor(name, scope).map(theme => ({ ...theme })),
  } });
  assert.equal(lookalike.meta.theme, stock.meta.theme, 'matching theme names are not a provenance token');
  assert.equal(mp4ReuseSource(lookalike), undefined);

  for (const body of ['<p>Raw author content.</p>', '![image](data:image/gif;base64,AA==)']) {
    const unsafe = await renderVideo(draft.replace('A safe scene.', body));
    assert.equal(mp4ReuseSource(unsafe), undefined);
  }
});


test('CLI forwards the original certified generated video to the MP4 exporter', async (t) => {
  const cwd = mkdtempSync(join(tmpdir(), 'raa-cli-mp4-proof-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  let calls = 0;
  const stdout = { write() {} };
  const code = await main(['video', '-', '--voice', 'off', '--no-open', '--mp4', '-o', 'video.html'], {
    cwd,
    stdin: '---\ntitle: Proof\n---\n## Scene\nA static note.\n> Spoken line.\n',
    env: { RAA_HOME: cwd, RAA_NO_UPDATE_CHECK: '1' },
    stdout, stderr: stdout,
    async exportMp4(file, output, { rendered }) {
      calls++;
      assert.equal(mp4ReuseSource(rendered), readFileSync(file, 'utf8'), 'the CLI keeps the renderer’s exact source certificate');
      assert.equal(output, join(cwd, 'video.mp4'));
      assert.equal(rendered.wav, null);
    },
  });
  assert.equal(code, 0);
  assert.equal(calls, 1);
});
