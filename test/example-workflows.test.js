import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { findChrome, openPage } from '../src/chrome.js';

const cli = fileURLToPath(new URL('../bin/am.js', import.meta.url));
const examples = fileURLToPath(new URL('../examples/workflows/', import.meta.url));
const browserSkip = process.env.AM_E2E !== '1' ? 'set AM_E2E=1 to test the rendered examples in Chrome'
  : !findChrome() ? 'no Chrome found (set AM_CHROME)' : typeof WebSocket === 'undefined' ? 'needs Node 22 (built-in WebSocket)' : false;

function render(t, name) {
  const dir = mkdtempSync(join(tmpdir(), 'am-example-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const file = join(dir, name + '.html');
  const { status, stdout, stderr, error } = spawnSync(process.execPath, [
    cli, 'render', name + '.md', '-o', file, '--no-open',
  ], { cwd: examples, env: { ...process.env, AM_HOME: dir, AM_NO_UPDATE_CHECK: "1" }, encoding: 'utf8', timeout: 15000 });
  assert.ifError(error);
  assert.equal(status, 0, stdout + stderr);
  assert.equal(stderr, '');
  assert.match(stdout, /STE ✓ 0 warnings/);
  assert.match(stdout, /^reply: .+$/m);
  // Do not count draft text in the hidden source or styling in the head as rendered content.
  const document = readFileSync(file, 'utf8');
  assert.match(document, /^<!doctype html>/i);
  assert.match(document, /<html[^>]+lang="en"[^>]+data-theme="claude"/);
  assert.match(document, /<meta http-equiv="Content-Security-Policy"/i);
  assert.doesNotMatch(document, /<(?:script|link)\b[^>]*\b(?:src|href)="https?:\/\//i);
  const body = document.slice(document.indexOf('<body')).replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
  return { file, body, stdout };
}

test('warehouse example renders a six-section report with decision evidence and a rollout plan', (t) => {
  const { body, stdout } = render(t, 'warehouse-rollout');
  assert.match(stdout, /doc · claude · 6 panels/);
  assert.match(body, /<h1>Warehouse scan rollout<\/h1>/);
  assert.match(body, /<dd class="am-stat-value">12\.6 s<\/dd>/);
  assert.match(body, /data-am-table="sort"/);
  assert.match(body, /class="am-risk am-risk--high"/);
  assert.match(body, /<input[^>]+aria-label="Record the old-screen baseline" checked>/);
  assert.match(body, /<details class="am-fold"[^>]*>/);
  assert.match(body, /href="#panel-F"/);
});

test('review example renders diff annotations and quotes the ledger from a real file', (t) => {
  const { body, stdout } = render(t, 'queue-retry-review');
  assert.match(stdout, /doc · claude · 4 panels/);
  assert.match(stdout, /code embedded from: queue-retry-fixture\/ledger\.js:2-7/);
  assert.match(body, /<h1>Notification retry review<\/h1>/);
  assert.match(body, /data-n="5"[\s\S]*?data-review-tone="blocking"/);
  assert.match(body, /class="am-ln am-ln--hl" data-n="5"/);
  assert.match(body, /insertIfAbsent/);
  assert.match(body, /role="tab"[^>]*>Concurrent deliveries<\/button>/);
});

test('rendered examples work as local files in a 390px viewport', { skip: browserSkip, timeout: 90000 }, async (t) => {
  const width = 390;
  async function check(name, inspect) {
    const { file } = render(t, name);
    const browser = await openPage(pathToFileURL(file).href, { width, height: 844 });
    try {
      await browser.evaluate('document.fonts.ready.then(() => true)');
      const widths = await browser.evaluate('({ viewport: innerWidth, page: document.documentElement.scrollWidth })');
      assert.equal(widths.viewport, width);
      assert.ok(widths.page <= width + 1, `${name} overflows: ${JSON.stringify(widths)}`);
      await inspect(browser.evaluate);
    } finally {
      await browser.close();
    }
  }

  await check('warehouse-rollout', async (evaluate) => {
    assert.equal(await evaluate("document.querySelector('.am-outline a[href=\"#panel-F\"]').hash"), '#panel-F');
    assert.equal(await evaluate(`(() => {
      const sort = document.querySelector('[data-am-table="sort"] th:nth-child(2) button');
      sort.click();
      return sort.closest('table').tBodies[0].rows[0].cells[0].textContent;
    })()`), 'Night');
    assert.deepEqual(await evaluate(`(() => {
      const fold = document.querySelector('.am-fold');
      const task = document.querySelector('input[aria-label="Test rollback on a spare device"]');
      fold.querySelector('summary').click();
      task.click();
      return [fold.open, task.checked];
    })()`), [true, true]);
  });

  await check('queue-retry-review', async (evaluate) => {
    const boxes = await evaluate(`(() => {
      const line = document.querySelector('#panel-B .am-ln[data-n="5"]');
      const note = document.querySelector('#panel-B .am-review-note[data-review-tone="blocking"]');
      return { lineBottom: line.getBoundingClientRect().bottom, noteTop: note.getBoundingClientRect().top, noteHeight: note.getBoundingClientRect().height };
    })()`);
    assert.ok(boxes.noteHeight > 0 && boxes.noteTop >= boxes.lineBottom - 1, 'the blocking note is visible below the code');
    assert.deepEqual(await evaluate(`(() => {
      const tab = document.querySelectorAll('[role="tab"]')[1];
      tab.click();
      const panel = document.getElementById(tab.getAttribute('aria-controls'));
      return [tab.getAttribute('aria-selected'), panel.checkVisibility(), panel.textContent.includes('two workers')];
    })()`), ['true', true, true]);
  });
});
