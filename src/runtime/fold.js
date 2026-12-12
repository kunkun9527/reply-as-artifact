// Native details needs no scripting on screen. Open the actual elements during print or export (also for engines without ::details-content).
(() => {
  let folds;
  const open = () => {
    if (folds) return;
    folds = [...document.querySelectorAll('.raa-fold:not([open])')];
    folds.forEach((el) => { el.open = true; });
  };
  const close = () => {
    folds?.forEach((el) => { el.open = false; });
    folds = undefined;
  };
  addEventListener('beforeprint', open);
  addEventListener('afterprint', close);
  addEventListener('raa:present', open);
  addEventListener('raa:restore', close);
})();
