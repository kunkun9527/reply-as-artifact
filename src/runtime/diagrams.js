// The source drawing remains intact. Interactive styles apply only on screen and never in image exports.
(() => {
  const all = (root, sel) => [...root.querySelectorAll(sel)];
  const show = (node, enabled) => node.toggleAttribute('data-raa-diagram-hidden', !enabled);
  const quiet = (node, dim) => node.toggleAttribute('data-raa-diagram-dim', dim);
  const labels = document.querySelector('.raa-toolbar[data-raa-diagram-ui]');
  if (!labels) return;
  const words = JSON.parse(labels.dataset.raaDiagramUi);
  const linked = (el) => Boolean(el.closest('.raa-explorer') || el.querySelector('[data-link], [data-drill]'));
  function button(parent, caption, action) {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'raa-btn';
    el.textContent = caption;
    el.addEventListener('click', action);
    parent.append(el);
    return el;
  }
  function controls(figure) {
    const el = document.createElement('div');
    el.className = 'raa-diagram-tools';
    el.setAttribute('data-export-skip', '');
    figure.after(el);
    return el;
  }
  function activate(node, action, caption) {
    node.setAttribute('tabindex', '0');
    if (caption) node.setAttribute('aria-label', caption);
    node.setAttribute('role', 'button');
    node.classList.add('raa-diagram-trigger');
    node.addEventListener('click', action);
    node.addEventListener('keydown', (ev) => {
      if (ev.key !== 'Enter' && ev.key !== ' ') return;
      ev.preventDefault();
      if (!ev.repeat) action();
    });
  }

  for (const figure of all(document, '.raa-flow, .raa-state')) {
    if (linked(figure)) continue;
    const nodes = all(figure, '[data-raa-graph-node]');
    const edges = all(figure, '[data-raa-graph-from]').map((edge) => {
      if (edge.tagName.toLowerCase() !== 'path') return edge;
      const group = edge.parentElement;
      for (const name of ['data-raa-graph-from', 'data-raa-graph-to']) group.setAttribute(name, edge.getAttribute(name));
      return group;
    });
    const visible = (n) => getComputedStyle(n).display !== 'none';
    const ends = (e) => [e.dataset.raaGraphFrom, e.dataset.raaGraphTo];
    const key = (n) => n.dataset.raaGraphNode;
    if (!nodes.length || !edges.length) continue;
    figure.querySelector('svg[role=img]')?.setAttribute('role', 'group');
    const bar = controls(figure);
    if (figure.classList.contains('raa-state')) {
      const status = document.createElement('span');
      status.setAttribute('aria-live', 'polite');
      let current, path;
      const reset = () => {
        current = nodes.find((n) => n.classList.contains('raa-node--initial') && visible(n));
        path = new Set();
        draw();
      };
      function draw() {
        for (const n of nodes) n.toggleAttribute('data-raa-diagram-selected', n === current);
        for (const e of edges) {
          const possible = Boolean(current && ends(e)[0] === key(current));
          e.toggleAttribute('data-raa-diagram-selected', path.has(e));
          quiet(e, Boolean(current && !possible && !path.has(e)));
          e.setAttribute('aria-disabled', String(!possible));
          e.setAttribute('tabindex', possible ? '0' : '-1');
        }
        status.textContent = current ? (current.dataset.key || (current.classList.contains('raa-node--initial') ? words.initial : words.final)) : words.choose;
      }
      button(bar, words.reset, reset);
      bar.append(status);
      for (const n of nodes) activate(n, () => { current = n; path.clear(); draw(); }, n.dataset.key || n.classList.contains('raa-node--initial') && words.initial || words.final);
      for (const e of edges) activate(e, () => {
        const [from, to] = ends(e);
        if (!current || key(current) !== from) return;
        const next = nodes.find((n) => key(n) === to && visible(n));
        if (next) { path.add(e); current = next; draw(); next.focus(); }
      }, e.dataset.raaGraphEvent);
      reset();
    } else {
      let current;
      function draw() {
        const found = new Set(current ? [key(current)] : []);
        const related = new Set();
        // Walk downstream and upstream independently; don't walk sideways through a common ancestor.
        if (current) for (const backward of [false, true]) {
          const visited = new Set(), stack = [key(current)];
          while (stack.length) {
            const id = stack.pop();
            if (visited.has(id)) continue;
            visited.add(id);
            found.add(id);
            for (const e of edges) {
              if (!visible(e)) continue;
              const [from, to] = backward ? ends(e).reverse() : ends(e);
              if (from === id || e.querySelector('[marker-start]') && to === id) {
                related.add(e);
                stack.push(from === id ? to : from);
              }
            }
          }
        }
        for (const n of nodes) {
          quiet(n, Boolean(current && !found.has(key(n))));
          n.toggleAttribute('data-raa-diagram-selected', n === current);
          n.setAttribute('aria-pressed', String(n === current));
        }
        for (const e of edges) quiet(e, Boolean(current && !related.has(e)));
      }
      button(bar, words.reset, () => { current = null; draw(); });
      for (const n of nodes) activate(n, () => { current = current === n ? null : n; draw(); }, n.dataset.key);
      draw();
    }
    figure.addEventListener('raa:diagram-view', () => bar.querySelector('button').click());
  }

  for (const figure of all(document, '.raa-seq')) {
    const steps = all(figure, 'svg > [data-step]');
    if (!steps.length) continue;
    const bar = controls(figure);
    const status = document.createElement('span');
    status.setAttribute('aria-live', 'polite');
    let index = steps.length;
    const draw = () => {
      steps.forEach((step, i) => show(step, i < index));
      status.textContent = `${index} / ${steps.length}`;
    };
    button(bar, words.play, () => { index = 1; draw(); });
    button(bar, words.previous, () => { index = Math.max(index - 1, 1); draw(); });
    button(bar, words.next, () => { index = Math.min(index + 1, steps.length); draw(); });
    button(bar, words.reset, () => { index = steps.length; draw(); });
    bar.append(status);
    draw();
  }

  for (const tree of all(document, '.raa-tree')) {
    if (linked(tree)) continue;
    for (const parent of all(tree, 'li, .raa-tree-col, .raa-tree-root')) {
      const target = parent.matches('.raa-tree-root') ? parent.nextElementSibling : [...parent.children].find((child) => child.matches('ul'));
      const label = [...parent.children].find((child) => child.matches('.raa-tree-label, .raa-tree-box'));
      if (!target?.matches('ul, .raa-tree-cols') || !label) continue;
      const toggle = button(label, '−', () => {
        const expanded = toggle.getAttribute('aria-expanded') !== 'true';
        toggle.setAttribute('aria-expanded', String(expanded));
        toggle.textContent = expanded ? '−' : '+';
        show(target, expanded);
      });
      toggle.className = 'raa-tree-toggle';
      toggle.setAttribute('data-export-skip', '');
      toggle.setAttribute('aria-expanded', 'true');
      toggle.setAttribute('aria-label', label.textContent.slice(0, -1).trim());
    }
  }

  for (const figure of all(document, '.raa-chart')) {
    if (linked(figure)) continue;
    if (figure.querySelector('[data-raa-legend]')) figure.querySelector('svg[role=img]')?.setAttribute('role', 'group');
    for (const node of all(figure, '[data-raa-legend]')) {
      const cls = node.dataset.raaLegend;
      const marks = all(figure, '.raa-ch-bar, .raa-ch-line, .raa-ch-dot, .raa-ch-val, .raa-ch-slice').filter((mark) => mark.classList.contains(cls) || mark.dataset.raaChartSeries === cls);
      if (!marks.length) continue;
      node.setAttribute('aria-pressed', 'true');
      activate(node, () => {
        const enabled = node.getAttribute('aria-pressed') !== 'true';
        node.setAttribute('aria-pressed', String(enabled));
        marks.forEach((mark) => show(mark, enabled));
        quiet(node, !enabled);
      }, node.textContent.trim());
    }
  }
})();
