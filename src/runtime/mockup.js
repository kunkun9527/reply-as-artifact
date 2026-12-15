(() => {
  const remarkMode = () => document.querySelector('[data-raa="remark"][aria-pressed="true"]');
  for (const widget of document.querySelectorAll('[data-raa-mockup]')) {
    const screens = [...widget.children];
    const show = (index, moveFocus) => {
      if (!screens[index]) return;
      screens.forEach((screen, i) => { screen.hidden = i !== index; });
      if (moveFocus) screens[index].querySelector('h3')?.focus();
    };
    widget.classList.add('raa-mockup--live');
    show(0, false);
    widget.addEventListener('click', (event) => {
      const button = event.target.closest('button[data-raa-go]');
      // In Remark mode let the click bubble to the existing element-level picker.
      if (remarkMode()) return;
      // An experiment in a mockup preview must never choose the containing ask option.
      event.stopPropagation();
      if (button) show(Number(button.dataset.raaGo), true);
    });
  }
})();
