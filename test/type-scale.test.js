// Type scale (#302): one module holds every text size. Page CSS reads the --raa-fs-* / --raa-ln-* variables (scaled by --raa-scale,
// 1 until a later PR sets it); drawing text keeps its viewBox units in --raa-fs-d-*, because Node measures the diagram there.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SCALE, SIZES, DRAWING, LINES, typeScaleCss } from '../src/themes/type-scale.js';
import { themes } from '../src/themes/registry.js';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const read = (path) => readFileSync(join(ROOT, path), 'utf8');

// The page stylesheets the scale covers. video.css is a fixed 1920x1080 stage and never takes the factor.
const PAGE_CSS_FILES = ['base.css', 'chart.css', 'subtitle.css', 'image-lightbox.css', 'update.css', 'delta.css', 'rtl.css', 'diff.css', 'math.css', 'close-after-reply.css'];
const pageCss = () => PAGE_CSS_FILES.map((file) => [file, read(`src/themes/${file}`)]);
const themeCss = () => themes('page').filter((t) => t.css).map((t) => [t.name, t.css]);

// A declaration whose property is font or font-size and whose value holds a px size.
const pxFont = (css) => [...css.matchAll(/\b(font|font-size)\s*:\s*([^;{}]*)/g)]
  .filter(([, , value]) => /\b[\d.]+px\b/.test(value))
  .map(([decl]) => decl.trim());

test('type scale: the module is frozen and the page CSS has no literal px font size', () => {
  assert.ok(Object.isFrozen(SCALE) && Object.isFrozen(SIZES) && Object.isFrozen(DRAWING) && Object.isFrozen(LINES));
  for (const [name, css] of [...pageCss(), ...themeCss()]) assert.deepEqual(pxFont(css), [], name);
});

test('type scale: every variable a stylesheet reads is defined by typeScaleCss, and every role is used', () => {
  const defined = new Set([...typeScaleCss().matchAll(/--(raa-fs-(?:d-)?[\w-]+|raa-ln-[\w-]+)\s*:/g)].map((m) => m[1]));
  const css = [...pageCss(), ...themeCss()].map(([, text]) => text).join('\n');
  const used = new Set([...css.matchAll(/var\(--(raa-fs-(?:d-)?[\w-]+|raa-ln-[\w-]+)/g)].map((m) => m[1]));
  for (const name of used) assert.ok(defined.has(name), `--${name} is read but not defined`);

  const components = readdirSync(join(ROOT, 'src/components')).filter((f) => f.endsWith('.js'))
    .map((f) => read(`src/components/${f}`)).join('\n') + read('src/svg/text.js');
  const uses = (group, role, prefix) => used.has(`${prefix}${role}`) || components.includes(`${group}.${role}`);
  for (const role of Object.keys(SIZES)) assert.ok(uses('SIZES', role, 'raa-fs-'), `SIZES.${role} is a dead role`);
  for (const role of Object.keys(DRAWING)) assert.ok(uses('DRAWING', role, 'raa-fs-d-'), `DRAWING.${role} is a dead role`);
  for (const role of Object.keys(LINES)) assert.ok(uses('LINES', role, 'raa-ln-'), `LINES.${role} is a dead role`);
});

test('type scale: components read the module, with no numeric font size left', () => {
  const files = readdirSync(join(ROOT, 'src/components')).filter((f) => f.endsWith('.js'));
  for (const file of files) {
    const src = read(`src/components/${file}`);
    assert.doesNotMatch(src, /\b\w*(?:FS|_SIZE)\s*=\s*\d/, `${file} has a numeric font-size constant`);
    assert.doesNotMatch(src, /font-size:\s*[\d.]+px/, `${file} has a literal px font size`);
  }
});

test('type scale: typeScaleCss scales page text and keeps the toolbar and lightbox header fixed', () => {
  const css = typeScaleCss();
  assert.match(css, /--raa-fs-body: calc\(14px \* var\(--raa-scale, 1\)\)/);
  assert.match(css, /\.raa-toolbar, \.raa-lightbox-header \{/);
  assert.match(css, /\.raa-toolbar, \.raa-lightbox-header \{[^}]*--raa-fs-body: 14px;/);
  assert.match(css, /--raa-fs-d-node: 13px;/);
  assert.match(css, /--raa-ln-segLine: calc\(16px \* var\(--raa-scale, 1\)\)/);
});

test('type scale: a line height plus a fixed offset is a calc, not a scaled combined length', () => {
  // The timeline axis is drawn from the dots, so it follows the time label at any scale; no combined whenRule length is needed.
  assert.equal('whenRule' in LINES, false);
  assert.match(read('src/themes/base.css'), /\.raa-tl-when \{[^}]*min-height: var\(--raa-ln-whenHeight\)/);
  // Each annotation note row is the note line (segLine) plus 1px; 17px scaled as a whole would drift away from its line.
  assert.equal('annotRow' in LINES, false);
  assert.match(read('src/themes/base.css'), /var\(--rows, 0\) \* \(var\(--raa-ln-segLine\) \+ 1px\)/);
  assert.doesNotMatch(typeScaleCss(), /--raa-ln-(whenRule|annotRow):/);
});
