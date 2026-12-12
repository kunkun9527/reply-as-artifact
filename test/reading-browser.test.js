// Real Chrome tests for progressive disclosure, keyboard tabs and the visible (not merely present) print/export content.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { openPage, findChrome } from '../src/chrome.js';
import { writePngSlices } from '../src/export.js';
import { renderDoc } from '../src/render.js';

const SKIP = process.env.RAA_E2E !== '1' ? 'set RAA_E2E=1 to run the browser reading tests'
  : !findChrome() ? 'no Chrome found (set RAA_CHROME)' : typeof WebSocket === 'undefined' ? 'needs Node 22 (built-in WebSocket)' : false;
const source = `---
theme: blueprint
template: doc
style: off
---
# Reading
## Panel

### Closed fold {fold where="file.js:10"}
This fold starts closed.

### Open fold {fold open}
This fold starts open.

### First {tab}
First tab's contents.

### Second {tab}
Second tab's contents.
`;

const visible = `(() => {
  // getClientRects can report skipped boxes; checkVisibility with contentVisibilityAuto detects a collapsed native details.
  const show = (el) => el.checkVisibility({ contentVisibilityAuto: true });
  return {
    folds: [...document.querySelectorAll('.raa-fold-body')].map(show),
    tabs: [...document.querySelectorAll('.raa-tab-panel')].map(show),
    headings: [...document.querySelectorAll('.raa-tab-heading')].map(show),
    strip: show(document.querySelector('.raa-tablist')),
    animating: [...document.querySelectorAll('.raa-tab-panel')].some((el) => getComputedStyle(el).animationName !== 'none'),
  };
})()`;
// CDP changes media immediately, but Chrome updates native details display locks on the next paint.
const painted = (evaluate) => evaluate('new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())))');
const staticLook = { folds: [true, true], tabs: [true, true], headings: [true, true], strip: false, animating: false };

async function inChrome(run, { noScript = false } = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'raa-reading-browser-'));
  const file = join(dir, 'reading.html');
  const html = renderDoc(source).html;
  writeFileSync(file, noScript ? html.replace(/<script>[\s\S]*?<\/script>/g, '') : html);
  let browser;
  try {
    browser = await openPage(pathToFileURL(file).href, { width: 1100, height: 900, startTimeoutMs: 90000 });
    await run(browser, file, dir);
  } finally {
    await browser?.close();
    rmSync(dir, { recursive: true, force: true });
  }
}

test('reading: native fold toggles; keyboard tabs keep selection, focus and visibility in sync', { skip: SKIP, timeout: 120000 }, () => inChrome(async ({ evaluate }) => {
  assert.deepEqual((await evaluate(visible)).tabs, [true, false]);
  assert.equal((await evaluate(visible)).animating, false, 'the first tab shows at once on load, without a fade');
  assert.deepEqual(await evaluate("[...document.querySelectorAll('.raa-fold')].map((el) => el.open)"), [false, true]);
  assert.deepEqual(await evaluate(`(() => {
    document.querySelector('.raa-fold summary').click();
    const first = document.querySelector('[role=tab]');
    first.focus();
    first.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    return [document.querySelector('.raa-fold').open, document.activeElement.textContent, document.activeElement.getAttribute('aria-selected'), first.tabIndex];
  })()`), [true, 'Second', 'true', -1]);
  assert.deepEqual((await evaluate(visible)).tabs, [false, true]);
  assert.equal((await evaluate(visible)).animating, true, 'a switch fades the new tab in');
}));

test('reading: print and CLI PNG reveal and label every tab and open every fold, with no animation', { skip: SKIP, timeout: 120000 }, () => inChrome(async (browser, file, dir) => {
  const { evaluate, page } = browser;
  await page('Emulation.setEmulatedMedia', { media: 'print' });
  await evaluate("dispatchEvent(new Event('beforeprint'))");
  await painted(evaluate);
  assert.deepEqual(await evaluate(visible), staticLook);
  const { data } = await page('Page.printToPDF', { printBackground: true });
  assert.ok(data?.length > 100, 'Chrome made a printable PDF');
  await page('Emulation.setEmulatedMedia', { media: 'screen' });
  await evaluate("dispatchEvent(new Event('afterprint'))");
  await painted(evaluate);
  assert.deepEqual(await evaluate("[...document.querySelectorAll('.raa-fold')].map((el) => el.open)"), [false, true]);
  assert.deepEqual((await evaluate(visible)).tabs, [true, false]);
  assert.ok((await writePngSlices(browser, file, join(dir, 'png'))).length);
  await painted(evaluate);
  assert.deepEqual(await evaluate(visible), staticLook);
}));

test('reading: without JS all labeled tabs are visible, and print expands closed folds', { skip: SKIP, timeout: 120000 }, () => inChrome(async ({ evaluate, page }) => {
  assert.deepEqual((await evaluate(visible)).tabs, [true, true]);
  assert.deepEqual((await evaluate(visible)).headings, [true, true]);
  await page('Emulation.setEmulatedMedia', { media: 'print' });
  await painted(evaluate);
  assert.deepEqual(await evaluate(visible), staticLook);
}, { noScript: true }));
