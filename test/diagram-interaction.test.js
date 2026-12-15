import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { pathToFileURL } from 'node:url';
import { findChrome, openPage } from '../src/chrome.js';
import { renderDoc } from '../src/render.js';

const draft = [
  '---', 'title: Interactions', '---',
  '## Process', '```flow', 'A -> B -> C', 'A -> D', '```',
  '## Transitions', '```state', '[*] -> Idle: begin', 'Idle -> Work: go', '```',
  '## Messages', '```sequence', 'A -> B: hello', 'B --> A: hello back', '```',
  '## Tree', '```tree list', 'Parent', '  Child', '    Grandchild', '```',
  '## Chart', '```chart bar', '| First | Second', 'North | 2 | 4', 'South | 4 | 7', '```',
  '## Shares', '```chart pie', 'Alpha | 1', 'Beta | 2', '```',
].join('\n');
const html = () => renderDoc(draft).html;

test('diagram enhancements preserve static markup and hashed CSP', () => {
  const page = html();
  assert.match(page, /Content-Security-Policy/);
  assert.match(page, /script-src 'sha256-/);
  assert.doesNotMatch(page.slice(0, page.indexOf('<script')), /<div class="raa-diagram-tools"/);
  assert.match(page, /<title>4<\/title>/);
  assert.match(page, /[\s]data-raa-graph-from="A"/);
  assert.match(page, /[\s]data-raa-graph-event="go"/);
  assert.match(page, /[\s]data-raa-legend="raa-ch-s2"/);
});

test('existing diagrams respond to keyboard; print and export ignore reader changes', {
  skip: process.env.RAA_E2E !== '1' || !findChrome() || typeof WebSocket === 'undefined',
}, async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'raa-diagrams-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const file = join(dir, 'page.html');
  writeFileSync(file, html());
  const browser = await openPage(pathToFileURL(file).href);
  try {
    // Actual CDP pointer hit testing on the state node; keyboard input then selects its outgoing event.
    const point = await browser.evaluate(`(() => {
      const text = document.querySelector('.raa-state [data-key="Idle"] text');
      text.scrollIntoView({block: 'center'});
      const {x, y, width, height} = text.getBoundingClientRect();
      return {x: x + width / 2, y: y + height / 2};
    })()`);
    await browser.page('Input.dispatchMouseEvent', { type: 'mousePressed', button: 'left', clickCount: 1, ...point });
    await browser.page('Input.dispatchMouseEvent', { type: 'mouseReleased', button: 'left', clickCount: 1, ...point });
    assert.deepEqual(await browser.evaluate(`[
      document.querySelector('.raa-state .raa-node[data-raa-diagram-selected]')?.dataset.key,
      document.querySelector('.raa-lightbox').hidden
    ]`), ['Idle', true]);
    await browser.evaluate(`document.querySelector('.raa-state [data-raa-graph-event="go"]').focus()`);
    await browser.page('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
    await browser.page('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
    assert.equal(await browser.evaluate(`document.querySelector('.raa-state .raa-node[data-raa-diagram-selected]').dataset.key`), 'Work');
    const state = await browser.evaluate(`(() => {
      const q = (sel) => document.querySelector(sel);
      const key = (sel) => q(sel).dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
      key('.raa-flow [data-key="B"]');
      q('.raa-state + .raa-diagram-tools button').click();
      key('.raa-state [data-raa-graph-event="begin"]');
      key('.raa-state [data-raa-graph-event="go"]');
      const hiddenPath = '.raa-seq svg > [data-step="1"]';
      q('.raa-seq + .raa-diagram-tools button').click();
      q('.raa-tree-toggle').click();
      key('.raa-chart [data-raa-legend="raa-ch-s2"]');
      key('.raa-chart [data-raa-legend="raa-ch-s1"]:has(.raa-ch-num)');
      const hidden = () => getComputedStyle(q(hiddenPath)).display === 'none';
      const screen = hidden();
      document.documentElement.setAttribute('data-raa-exporting', '');
      const exportVisible = !hidden();
      document.documentElement.removeAttribute('data-raa-exporting');
      return { dim: q('.raa-flow [data-key="D"]').hasAttribute('data-raa-diagram-dim'),
        current: q('.raa-state .raa-node[data-raa-diagram-selected]').dataset.key,
        traversed: document.querySelectorAll('.raa-state [data-raa-graph-event][data-raa-diagram-selected]').length,
        screen, exportVisible, tree: q('.raa-tree-toggle').getAttribute('aria-expanded'),
        slice: getComputedStyle(q('.raa-ch-slice.raa-ch-s1')).display,
        series: q('.raa-chart [data-raa-legend="raa-ch-s2"]').getAttribute('aria-pressed') };
    })()`);
    assert.deepEqual(state, { dim: true, current: 'Work', traversed: 2, screen: true, exportVisible: true, tree: 'false', slice: 'none', series: 'false' });
    await browser.page('Emulation.setEmulatedMedia', { media: 'print' });
    assert.equal(await browser.evaluate(`getComputedStyle(document.querySelector('.raa-seq svg > [data-step="1"]')).display !== 'none' &&
      getComputedStyle(document.querySelector('.raa-seq + .raa-diagram-tools')).display === 'none'`), true);
    const pdf = await browser.page('Page.printToPDF', { printBackground: true });
    assert.ok(Buffer.from(pdf.data, 'base64').subarray(0, 5).equals(Buffer.from('%PDF-')));
  } finally {
    await browser.close();
  }
});
