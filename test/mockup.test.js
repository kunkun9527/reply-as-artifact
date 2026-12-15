import { test } from 'node:test';
import assert from 'node:assert/strict';
import component, { readMockup } from '../src/components/mockup.js';
import { renderDoc } from '../src/render.js';

test('mockup supports forward/back links and rejects broken drafts at their source line', () => {
  assert.deepEqual(readMockup('# A\nNext -> B\n# B\nBack -> A').map(s => s.elements[0].target), ['B', 'A']);
  for (const [text, line] of [['orphan', 1], ['# A\n# A', 2], ['# A\nGo -> B', 2], ['# A\nGo -> ', 2]]) {
    assert.throws(() => readMockup(text), (e) => e.name === 'ComponentError' && e.line === line);
  }
});

test('mockup provides all screens in static markup, safe text, and normal ask previews', () => {
  const rows = '# A\n<img src=no>\nGo -> B\n# B\nBack -> A';
  const html = component.render(rows);
  assert.doesNotMatch(html, /<img| hidden[ >]/);
  assert.match(html, /data-raa-go="1">Go/);
  assert.match(html, /data-raa-mock-remark="A \/ Go"/);
  const doc = ['---', 'title: Choose', '---', '## Plan', '```ask cards', 'Which?', '* A', '  :::mockup',
    ...rows.split('\n').map(line => '  ' + line), '  :::', '- B', '```'].join('\n');
  assert.match(renderDoc(doc).html, /class="raa-ask-preview"><div class="raa-mockup"/);
});

