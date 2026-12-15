
// ── Change markers: the Before / Changes / After switch ─────────────
// The switch starts hidden because it needs this script. It swaps the raa-view-* class of its diagram; the delta styles show the colors and badges only in
// the Changes view and hide the items that do not exist in the view.
(() => {
  const VIEWS = ['before', 'changes', 'after'];
  const setView = (el, view) => {
    el.classList.remove(...VIEWS.map((v) => `raa-view-${v}`));
    el.classList.add(`raa-view-${view}`);
  };
  for (const bar of document.querySelectorAll('.raa-delta-bar')) {
    const view = bar.parentElement;
    const group = bar.querySelector('.raa-delta-switch');
    if (!group) continue;
    group.hidden = false;
    group.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-view]');
      if (!btn) return;
      setView(view, btn.dataset.view);
      view.dispatchEvent(new Event('raa:diagram-view'));
      for (const b of group.querySelectorAll('button')) b.setAttribute('aria-pressed', String(b === btn));
    });
  }
  // The expand button copies only the drawing into the viewer; the viewer shows the view the diagram is in.
  document.addEventListener('click', (e) => {
    const host = e.target.closest?.('.raa-diagram-expand')?.parentElement;
    const canvas = document.querySelector('.raa-lightbox-canvas');
    const view = host && VIEWS.find((v) => host.classList.contains(`raa-view-${v}`));
    if (view && canvas) setView(canvas, view);
  });
})();
