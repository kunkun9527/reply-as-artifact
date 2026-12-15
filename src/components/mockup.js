import { esc } from '../svg/text.js';
import { ComponentError, contentLines } from './error.js';

export function readMockup(source) {
  const screens = new Map();
  let screen;
  for (const { text, line } of contentLines(source)) {
    const heading = text.match(/^#\s+(.+)$/);
    if (heading) {
      const title = heading[1];
      if (screens.has(title)) throw new ComponentError('mockup: duplicate screen: ' + title, line);
      screen = { title, elements: [] };
      screens.set(title, screen);
      continue;
    }
    if (!screen) throw new ComponentError('mockup: start with # Screen', line);
    const fields = text.split(/\s+->(?:\s+|$)/);
    if (fields.length > 2 || !fields[0] || (fields.length === 2 && !fields[1])) {
      throw new ComponentError('mockup: write Label -> Screen', line);
    }
    screen.elements.push({ label: fields[0].trim(), target: fields[1]?.trim(), line });
  }
  if (!screens.size) throw new ComponentError('mockup: add a screen', 1);
  for (const { elements } of screens.values()) {
    for (const { target, line } of elements) {
      if (target && !screens.has(target)) throw new ComponentError('mockup: unknown screen: ' + target, line);
    }
  }
  return [...screens.values()];
}

export default {
  name: 'mockup',
  summary: 'Clickable wireframe screens',
  pageOnly: true,
  pageOnlyReason: 'the reader navigates the prototype',
  syntax: '# Screen starts a screen. Plain lines draw elements. Label -> Screen opens the named screen. The first screen is the start.',
  example: '```mockup\n# Home\nWelcome\nContinue -> Done\n# Done\nBack -> Home\n```',
  render(text) {
    const screens = readMockup(text);
    const indices = new Map(screens.map(({ title }, i) => [title, i]));
    return '<div class="raa-mockup" data-raa-mockup>' + screens.map(({ title, elements }, i) =>
      '<section class="raa-mock-screen" data-raa-screen="' + i + '"><h3 tabindex="-1">' + esc(title) + '</h3>' +
      elements.map(({ label, target }) => {
        const context = esc(title + ' / ' + label);
        const body = target
          ? '<button type="button" data-raa-go="' + indices.get(target) + '">' + esc(label) + '</button><span class="raa-mock-to"> → ' + esc(target) + '</span>'
          : esc(label);
        return '<div class="raa-mock-el" data-raa-mock-remark="' + context + '">' + body + '</div>';
      }).join('') + '</section>').join('') + '</div>';
  },
};

