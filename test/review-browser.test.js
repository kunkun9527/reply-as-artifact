// Browser seam: notes line up with code on wide screens and stay visible under the line in print and narrow panels.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { connect, devtoolsUrl, findChrome } from '../src/video/export.js';
import { renderDoc } from '../src/render.js';

const CHROME = findChrome();
const skip = process.env.RAA_E2E !== '1' ? 'set RAA_E2E=1' : !CHROME ? 'no Chrome found' : typeof WebSocket === 'undefined' ? 'needs Node 22' : false;

test('e2e review: sidebar alignment, narrow-line placement, and print without JavaScript', { skip, timeout: 60000 }, async () => {
  const tmp = mkdtempSync(join(tmpdir(), 'raa-review-browser-'));
  const file = join(tmp, 'review.html');
  const draft = [
    '---', 'theme: blueprint', 'lang: en', 'style: off', '---', '## A Change',
    '\`\`\`js start=9', 'prepare();', 'save();', 'finish();', '\`\`\`',
    '\`\`\`review', '10 blocking: Check save.', '\`\`\`',
    '\`\`\`compare', 'Direct', '+ Fewer steps', '* Staged', '+ Check before saving', '\`\`\`',
  ].join('\n');
  writeFileSync(file, renderDoc(draft).html);
  const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${join(tmp, 'profile')}`, '--no-first-run', '--no-default-browser-check', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  // Install the listener before connecting so teardown also handles early exits.
  const closed = new Promise((resolve) => chrome.once('close', resolve));
  let cdp;
  try {
    cdp = await connect(await devtoolsUrl(chrome));
    const { targetId } = await cdp.send('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await cdp.send('Target.attachToTarget', { targetId, flatten: true });
    const send = (method, params) => cdp.send(method, params, sessionId);
    await send('Page.enable');
    const read = async (width, media) => {
      await send('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: false });
      await send('Emulation.setEmulatedMedia', { media });
      // Inspect generated HTML with scripting disabled: sidebars and print must not depend on JS.
      await send('Emulation.setScriptExecutionDisabled', { value: true });
      const loaded = cdp.once('Page.loadEventFired');
      await send('Page.navigate', { url: pathToFileURL(file).href });
      await loaded;
      const browser = await send('Runtime.evaluate', {
        expression: `(() => {
          const boxes = [...document.querySelectorAll('.raa-ln[data-n="10"], .raa-review-note, .raa-compare-option')];
          return boxes.map(node => {
            const { x, y, width, height } = node.getBoundingClientRect();
            return { x, y, width, height, transition: getComputedStyle(node).transitionDuration };
          });
        })()`,
        returnByValue: true,
      });
      assert.equal(browser.exceptionDetails, undefined);
      const boxes = browser.result.value;
      assert.equal(boxes.length, 4);
      assert.ok(boxes.every((box) => box.width > 0 && box.height > 0), 'all notes and cards are visible');
      return boxes;
    };

    const [desktopCode, desktopNote, desktopA, desktopB] = await read(1440, 'screen');
    assert.ok(desktopNote.x >= desktopCode.x + desktopCode.width - 1, 'the note occupies the code sidebar');
    assert.ok(Math.abs(desktopNote.y - desktopCode.y) < 2, 'the note begins at the line');
    assert.ok(desktopB.x > desktopA.x && Math.abs(desktopA.height - desktopB.height) < 2, 'cards share a row and are equally high');

    const [mobileCode, mobileNote, mobileA, mobileB] = await read(430, 'screen');
    assert.ok(mobileNote.y >= mobileCode.y + mobileCode.height, 'the note follows its source line');
    assert.ok(mobileB.y >= mobileA.y + mobileA.height, 'the cards stack on mobile');

    const [printCode, printNote, printCard] = await read(1440, 'print');
    assert.ok(printNote.y >= printCode.y + printCode.height, 'notes are printed under their source lines');
    assert.equal(printCard.transition, '0s');
  } finally {
    // Ask Chrome to close its profile and child processes before deleting it.
    if (cdp) void cdp.send('Browser.close').catch(() => {});
    else chrome.kill();
    const terminate = setTimeout(() => chrome.kill('SIGKILL'), 3000);
    try {
      await closed;
    } finally {
      clearTimeout(terminate);
      cdp?.close();
    }
    rmSync(tmp, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
  }
});
