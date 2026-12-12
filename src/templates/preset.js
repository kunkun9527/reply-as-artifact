// A preset changes hierarchy, not what the draft says. Each panel stays in DOM, keyboard and outline order.
import { doc } from './doc.js';
import { isCode } from '../review-blocks.js';

function reviewPairs(panels) {
  const sides = new Map();
  for (let i = 0; i + 1 < panels.length; i++) {
    const code = panels[i];
    const notes = panels[i + 1];
    // Keep prepared inline reviews and mixed media full-width. Pair only neighboring code and prose panels; never
    // move an observation from another part of the draft or infer a relationship from title words.
    const codeOnly = code.blocks.length && code.blocks.every(isCode);
    const proseOnly = notes.blocks.length && notes.blocks.every((b) => b.type === 'md');
    if (!codeOnly || !proseOnly || code.attrs.bare || notes.attrs.bare) continue;
    sides.set(code.id, 'code');
    sides.set(notes.id, 'notes');
    i++;
  }
  return (panel) => sides.has(panel.id) ? ` data-review-side="${sides.get(panel.id)}"` : '';
}

function reportFocus(panels) {
  const first = (kind) => panels.find((p) => p.blocks.some((b) => b.type === 'fence' && b.lang === kind))?.id;
  const metrics = first('stats');
  const chart = first('chart');
  return ({ id }) => {
    const focus = [id === metrics ? 'metrics' : '', id === chart ? 'chart' : ''].filter(Boolean);
    return focus.length ? ` data-report-focus="${focus.join(' ')}"` : '';
  };
}

export function presetDoc(data) {
  const preset = data.meta.layout;
  return doc(data, {
    mainAttrs: ` data-layout="${preset}"`,
    panelAttrs: preset === 'review' ? reviewPairs(data.panels) : reportFocus(data.panels),
  });
}
