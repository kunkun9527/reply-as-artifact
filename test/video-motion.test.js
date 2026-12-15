import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, existsSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';
import { openPage } from '../src/chrome.js';
import { pathToFileURL } from 'node:url';
import { renderVideo } from '../src/video/render.js';
import { renderDoc } from '../src/render.js';
import { connect, devtoolsUrl, findChrome } from '../src/video/export.js';

const DRAFT = [
  '---', 'title: Motion', 'lang: en', '---',
  '## Bars', '```chart bar', 'Low | -3', 'High | 6', '```', '> These bars grow from zero.',
  '## Lines', '```chart line', 'Low | 1', 'High | 6', '```', '> The line joins both points.',
  '## Donut', '```chart pie', 'One | 1', 'Two | 2', '```', '> Each segment gets a share.',
  '## Readout', '```stats', '24 | Boxes', '```', '```limits', 'Time | 12 | 10', '```', '> Both readouts reflect the change.',
  '## Handoff', '```sequence', 'Agent -> User: Reply', '```', '> [User] gets the reply.',
  '## Code', '```js', 'const answer = 42;', 'return answer;', '```', '> These lines make the choice.',
].join('\n');

test('charts only carry motion geometry in video; old draft syntax still renders', async () => {
  const { html } = await renderVideo(DRAFT);
  assert.match(html, /<rect class="raa-ch-bar[^"]+" data-amv-bar="y:0"/);
  assert.match(html, /<rect class="raa-ch-bar[^"]+" data-amv-bar="y:100"/);
  assert.match(html, /<path class="raa-ch-slice[^"]+" data-amv-arc="[^"]+"/);
  const { html: page } = await renderDoc(DRAFT);
  assert.doesNotMatch(page, /<(?:path|rect) [^>]+ data-amv-(?:arc|bar)=/);
});

const CHROME = process.env.RAA_E2E === '1' && findChrome();
const SKIP = !CHROME || typeof WebSocket === 'undefined';
test('e2e: analytic motion restores authored geometry and the same frame after reverse seeks', { skip: SKIP, timeout: 45000 }, async () => {
  const dir = mkdtempSync(join(tmpdir(), 'raa-motion-'));
  const file = join(dir, 'video.html');
  const desktop = await renderVideo(DRAFT);
  writeFileSync(file, desktop.html);
  const chrome = spawn(CHROME, [
    '--headless=new', '--remote-debugging-port=0', `--user-data-dir=${join(dir, 'profile')}`,
    '--no-first-run', '--mute-audio', '--force-device-scale-factor=1', '--window-size=1920,1080', 'about:blank',
  ], { stdio: ['ignore', 'ignore', 'pipe'] });
  let cdp;
  try {
    cdp = await connect(await devtoolsUrl(chrome));
    const { targetId } = await cdp.send('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await cdp.send('Target.attachToTarget', { targetId, flatten: true });
    const send = (method, params) => cdp.send(method, params, sessionId);
    const evaluate = async (expression) => {
      const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
      assert.ok(!r.exceptionDetails, r.exceptionDetails?.exception?.description ?? r.exceptionDetails?.text);
      return r.result.value;
    };
    await send('Page.enable');
    const loaded = cdp.once('Page.loadEventFired');
    await send('Page.navigate', { url: pathToFileURL(file).href });
    await loaded;
    const motion = await evaluate(`(() => {
      const data = JSON.parse(document.querySelector('#amv-data').textContent);
      const scenes = [...document.querySelectorAll('.amv-scene')];
      const query = (i, sel) => scenes[i].querySelector(sel);
      const times = data.segments.map((s) => s.beats[0]?.start ?? s.start);
      window.__amv.exportMode();
      render(data.duration);
      const pie = query(3, '[data-amv-arc]');
      const full = pie.getAttribute('d');
      const target = times[1] + 0.35;
      render(target);
      const bar = query(1, '[data-amv-bar]');
      const bars = [...scenes[1].querySelectorAll('[data-amv-bar]')].map((bar) => bar.style.transformOrigin);
      const growingBar = bar.style.transform;
      render(times[2] + 0.58);
      const line = query(2, '.raa-ch-line');
      const drawingLine = line.style.strokeDashoffset;
      render(times[3] + 0.35);
      const sweeping = pie.getAttribute('d') !== full;
      render(times[4] + 0.58);
      const filling = query(4, '.raa-lim-fill').style.transform;
      const counting = query(4, '.raa-stat-value').textContent;
      render(times[5] + 0.35);
      const dot = query(5, '.amv-packet');
      const packet = Boolean(dot?.getAttribute('cx')) && Number(dot.style.opacity) > 0;
      const focus = Boolean(query(5, '.amv-hl')) && Boolean(query(5, '.amv-dim'));
      render(times[6] + 0.35);
      const typing = query(6, '.raa-ln').style.clipPath;
      render(data.duration);
      const reset = pie.getAttribute('d') === full && !bar.style.transform && !line.style.strokeDashoffset
        && query(4, '.raa-stat-value').textContent === '24' && !query(6, '.raa-ln').style.clipPath;
      render(target);
      window.motionTest = { target, length: data.duration };
      return { bars, growingBar, drawingLine, sweeping, filling, counting, packet, focus, typing, reset };
    })()`);
    assert.deepEqual(motion.bars, ['center 0%', 'center 100%']);
    assert.match(motion.growingBar, /^scaleY\(0\./);
    assert.ok(Number.parseFloat(motion.drawingLine) > 0);
    assert.equal(motion.sweeping, true);
    assert.match(motion.filling, /^scaleX\(0\./);
    assert.ok(Number(motion.counting) > 0 && Number(motion.counting) < 24);
    assert.equal(motion.packet, true);
    assert.equal(motion.focus, true);
    assert.match(motion.typing, /^inset\(/);
    assert.equal(motion.reset, true);
    const capture = () => send('Page.captureScreenshot', {
      format: 'png', captureBeyondViewport: true, clip: { x: 0, y: 0, width: 1920, height: 1080, scale: 1 },
    });
    const frame = await capture();
    await evaluate('render(motionTest.length); render(0); render(motionTest.target);');
    assert.equal((await capture()).data, frame.data);
  } finally {
    cdp?.close();
    await new Promise((resolve) => {
      const timer = setTimeout(resolve, 3000);
      chrome.once('exit', () => { clearTimeout(timer); resolve(); });
      chrome.kill();
    });
    try { rmSync(dir, { recursive: true, force: true, maxRetries: 3, retryDelay: 200 }); }
    catch (e) { console.warn(`Could not remove ${dir}: ${e.message}`); }
  }
});

test('e2e: the player button downloads a caption-free WebM and clears the progress overlay', { skip: SKIP, timeout: 120000 }, async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'raa-webm-button-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const file = join(dir, 'offline.html');
  const { html } = await renderVideo('---\ntitle: Offline\n---\n## Pilot\n```chart bar\nA | 4\nB | 7\n```\n> Sales rose.', { burnSubtitles: false });
  writeFileSync(file, html);
  const browser = await openPage(pathToFileURL(file).href, { width: 1280, height: 720 });
  try {
    await browser.page('Page.setDownloadBehavior', { behavior: 'allow', downloadPath: dir });
    const button = '[data-amv="export"]';
    const result = await browser.evaluate(`(() => {
      const beat = JSON.parse(document.getElementById('amv-data').textContent).segments[1].beats[0];
      window.render(beat.start + 0.5);
      const caption = document.querySelector('.amv-caption span');
      const label = document.title;
      document.querySelector('${button}').click();
      return [caption.textContent, getComputedStyle(caption).opacity, label];
    })()`);
    assert.deepEqual(result.slice(0, 2), ['Sales rose.', '0']);
    const output = join(dir, result[2] + '.webm');
    for (let i = 0; i < 400 && !existsSync(output); i++) {
      await wait(250);
      const error = await browser.evaluate('window.__amvEnc.progress().error');
      assert.ok(!error, error);
    }
    const bytes = readFileSync(output);
    assert.equal(bytes.subarray(0, 4).toString('hex'), '1a45dfa3');
    assert.match(bytes.subarray(0, 64).toString('latin1'), /webm/);
    assert.equal(await browser.evaluate('document.querySelector(".amv-exporting") === null'), true);
  } finally {
    await browser.close();
  }
});
