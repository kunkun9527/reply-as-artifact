import { test } from 'node:test';
import assert from 'node:assert/strict';
import whatIf, { readScenario } from '../src/components/what-if.js';
import { calculate } from '../src/runtime/arithmetic.js';
import { renderDoc } from '../src/render.js';

test('what-if: precedence, parentheses, negative numbers and undefined intermediate values', () => {
  const run = (expr) => calculate(readScenario('x: -1..10 = 2\nTotal = ' + expr).outputs[0].program, [2]);
  assert.equal(run('3 * (x + 2) - -1'), '13');
  assert.equal(run('8 / x / 2 + 4 * --x'), '10');
  assert.equal(run('3 - 2 - 1'), '0');
  assert.equal(run('0.1 + 0.2'), '0.3');
  assert.equal(run('1 / (x / (x - 2))'), '—');
  assert.equal(calculate(['oops'], [1]), '—');
  assert.equal(calculate([1, 2], [1]), '—');
});

test('what-if: malformed drafts and non-arithmetic expressions stop at the draft line', () => {
  for (const bad of ['', 'x: 2..1 = 2', 'x: 1..2 = 3', 'Cost = 2', 'x: 1..3 = 2\nx: 1..3 = 2', 'x: 1..3 = 2']) {
    assert.throws(() => readScenario(bad), /what-if:/);
  }
  for (const bad of ['x *', 'x x', 'y', '(x', 'x()', 'x[1]', 'x.foo', '1e4', 'x ^ 2', '3'.repeat(513)]) {
    assert.throws(() => readScenario('x: 1..2 = 1\nA = ' + bad), (e) => e.name === 'ComponentError' && e.line === 2);
  }
});

test('what-if: multiple outputs show safe, correct initial results even without JavaScript', () => {
  const html = whatIf.render('x: -1.2..3 = 0.5\ny: 0..10 = 5\n<img> = x * y\nB = x + y');
  assert.match(html, /step="0.1"/);
  assert.doesNotMatch(html, /<img>/);
  assert.match(html, />2.5<\/output>/);
  assert.match(html, />5.5<\/output>/);
  assert.match(renderDoc('---\ntitle: Cost\n---\n## A Input\n' + whatIf.example).html, /class="raa-scenario"/);
});
