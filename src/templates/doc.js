// doc: linear explanation. Single-column reading; with 3 or more panels an outline rail (one tick per section) sits beside the body.
import { panelHtml, headHtml } from './panel.js';
import { esc } from '../svg/text.js';

// The rail is native markup: <details> opens the list and the links jump with no script; src/runtime/outline.js only enhances it.
// "left" and "right" are the inline-start and inline-end side of the body, so they mirror on a right-to-left page.
function outlineRail(panels, where, label, explicit) {
  const name = esc(label);
  const ticks = panels.map((p) => `<i class="am-tick" data-id="${esc(p.id)}" data-title="${esc(p.id)} · ${esc(p.title)}"></i>`).join('');
  const links = panels.map((p) => `<li><a href="#panel-${esc(p.id)}">${esc(p.id)} · ${esc(p.title)}</a></li>`).join('');
  return `<nav class="am-toc" aria-label="${name}" data-side="${where}" data-flow="in"${explicit ? ' data-side-explicit' : ''}><details class="am-outline"><summary aria-label="${name}"><span class="am-ticks" aria-hidden="true">${ticks}</span></summary><ol class="am-outline-list">${links}</ol></details><div class="am-contents"><p>${name}</p><ol>${links}</ol></div></nav>\n`;
}

// main: the class of the <main> element; mainAttrs: more attributes for it; lead: markup that opens the body, before the first panel; panelAttrs:
// more attributes for the <section> of a panel. The explorer template sets them (src/templates/explorer.js).
export function doc({ meta, introHtml, panels, ui, language, explicitOutline }, { main = 'am-doc', mainAttrs = '', lead = '', panelAttrs = () => '' } = {}) {
  const withToc = panels.length >= 3;
  const where = meta.outline === 'left' ? 'start' : 'end';
  const toc = withToc ? outlineRail(panels, where, ui?.toc ?? 'Contents', explicitOutline) : '';
  return `<main class="${main}"${mainAttrs}>
${headHtml(meta, introHtml, language)}
<div class="am-doc-layout${withToc ? ` am-doc-layout--rail-${where}` : ''}">
${toc}<div class="am-doc-body">
${lead}${panels.map((p) => panelHtml(p, { grid: false, attrs: panelAttrs(p) })).join('\n')}
</div>
</div>
</main>`;
}
