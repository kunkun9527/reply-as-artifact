// No panels are hidden until a tab group successfully initialises. All panels and their headings are available to print and export.
(() => {
  for (const group of document.querySelectorAll('.am-tabs')) {
    const list = group.querySelector(':scope > .am-tablist');
    const tabs = [...list.children];
    const panels = [...group.querySelectorAll(':scope > .am-tab-panel')];
    const select = (index, focus) => {
      tabs.forEach((tab, i) => {
        const selected = i === index;
        tab.tabIndex = selected ? 0 : -1;
        tab.setAttribute('aria-selected', String(selected));
        panels[i].toggleAttribute('data-am-inactive', !selected);
      });
      if (focus) tabs[index].focus();
      // The sheet layout measures its contents; a new tab can have a wider diagram or a taller code sample.
      window.dispatchEvent(new Event('resize'));
    };
    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => select(index, false));
      tab.addEventListener('keydown', (e) => {
        const rtl = getComputedStyle(list).direction === 'rtl';
        let next;
        if (e.key === 'ArrowRight') next = index + (rtl ? -1 : 1);
        else if (e.key === 'ArrowLeft') next = index + (rtl ? 1 : -1);
        else if (e.key === 'Home') next = 0;
        else if (e.key === 'End') next = tabs.length - 1;
        else return;
        e.preventDefault();
        e.stopPropagation();
        select((next + tabs.length) % tabs.length, true);
      });
    });
    select(0, false);
    group.classList.add('am-tabs--active');
  }
})();
