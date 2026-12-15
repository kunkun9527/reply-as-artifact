// A stricter oracle than lossy decoded frame comparison: run the production
// MP4 pose reader/cache and check every decision against the fresh JPEG that
// the always-capture loop would use at that same time in this browser target.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { openPage } from '../../src/chrome.js';
import { renderVideo } from '../../src/video/render.js';
import { createMp4FrameCache, installMp4PoseReader, mp4ReuseSource } from '../../src/video/mp4-reuse.js';

const [draft, output, rate = '1'] = process.argv.slice(2);
assert(draft && output, 'Usage: node bench/mp4-frame-reuse/verify-captures.mjs DRAFT NEW_REPORT.json [NARRATION_RATE=1]');
const result = await renderVideo(await readFile(draft, 'utf8'), { narrationRate: +rate });
const source = mp4ReuseSource(result);
assert.equal(source, result.html, 'expected a renderer-attested stock fixture');
const dir = await mkdtemp(join(tmpdir(), 'raa-reuse-oracle-'));
let player;
try {
  const path = join(dir, 'video.html');
  await writeFile(path, source);
  player = await openPage(pathToFileURL(path).href, { width: 1920, height: 1080, deviceScaleFactor: 1 });
  const { duration, fps } = await player.evaluate('document.fonts.ready.then(() => { window.__amv.exportMode(); return { duration: window.__amv.duration, fps: window.__amv.fps }; })');
  let proving = await player.evaluate('(' + installMp4PoseReader.toString() + ')()') === true;
  assert(proving, 'expected eligible DOM/resources in the actual browser');
  const frames = Math.ceil(duration * fps);
  const cache = createMp4FrameCache();
  const candidate = createHash('sha256'), fresh = createHash('sha256');
  let reused = 0;
  const failures = [];
  for (let i = 0; i < frames; i++) {
    const time = i / fps;
    const state = proving ? await player.evaluate(`window.__raaMp4Pose(${time})`)
      : await player.evaluate(`render(${time})`);
    proving &&= state === true || state === false;
    const previous = cache.get(state);
    const { data } = await player.page('Page.captureScreenshot', { format: 'jpeg', quality: 92,
      clip: { x: 0, y: 0, width: 1920, height: 1080, scale: 1 } });
    const jpeg = Buffer.from(data, 'base64');
    fresh.update(jpeg);
    candidate.update(previous || jpeg);
    if (previous) {
      reused++;
      if (!previous.equals(jpeg)) failures.push(i);
    } else cache.set(state, jpeg);
    if (i % 300 === 0) console.error('Checked', i + 1, '/', frames);
  }
  const report = { frames, fps, duration, narrationRate: +rate, candidateReused: reused,
    exactJpegCandidateSha256: candidate.digest('hex'), exactJpegFreshSha256: fresh.digest('hex'), mismatchFrames: failures };
  await writeFile(output, JSON.stringify(report, null, 2) + '\n', { flag: 'wx' });
  assert.equal(failures.length, 0, 'all JPEGs the candidate would reuse must match a fresh capture');
  assert.equal(report.exactJpegCandidateSha256, report.exactJpegFreshSha256);
  assert(reused > 0, 'test must exercise at least one reuse');
  console.log(JSON.stringify(report));
} finally {
  await player?.close();
  await rm(dir, { recursive: true, force: true });
}
