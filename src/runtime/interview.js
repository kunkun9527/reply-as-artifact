// The selector never contains reader or draft text. Re-evaluate conditions in document
// order so a hidden parent cannot activate a descendant or send a stale answer.
function bindInterviews(saved, panelOf, changed) {
  const occurrences = new Map();
  const forms = [];
  for (const form of document.querySelectorAll('.raa-interview')) {
    if (form.closest('.raa-ask-preview')) continue;
    const rows = [...form.querySelectorAll('fieldset')].map((el) => ({
      el, question: el.querySelector('legend')?.textContent,
      controls: [...el.querySelectorAll('input, button')], kind: el.dataset.kind, order: [],
    }));
    if (rows.some((r) => !r.question || !r.controls.length ||
        (r.kind === 'rank' && r.controls.some((c) => !c.querySelector('b'))))) continue;
    const panel = panelOf(form).id;
    const fingerprint = JSON.stringify([panel, rows.map(({ el, kind, question, controls }) =>
      [kind, question, el.dataset.prev, el.dataset.equals, kind === 'text' ? [] : controls.map((c) => c.value)])]);
    const n = occurrences.get(fingerprint) || 0;
    occurrences.set(fingerprint, n + 1);
    const key = n + ':' + fingerprint;
    const previous = saved?.[key];
    const sync = () => {
      for (const row of rows) {
        const { el, controls, kind, order } = row;
        const parent = rows[Number(el.dataset.prev) - 1];
        if (parent) {
          const allowed = parent.kind === 'rank' ? parent.values.slice(0, 1) : parent.values;
          el.hidden = !allowed.includes(el.dataset.equals);
        }
        if (el.hidden) {
          order.length = 0;
          for (const c of controls) {
            if (kind === 'text') c.value = '';
            else c.checked = false;
          }
        }
        if (kind === 'rank') {
          for (const button of controls) {
            const rank = order.indexOf(button.value) + 1;
            button.setAttribute('aria-pressed', String(Boolean(rank)));
            button.querySelector('b').textContent = rank ? rank + '. ' : '';
          }
        }
        row.values = el.hidden ? [] : kind === 'rank' ? [...order] : kind === 'text'
          ? [controls[0].value.trim()].filter(Boolean) : controls.filter((c) => c.checked).map((c) => c.value);
      }
    };
    const update = () => { sync(); changed(); };
    rows.forEach(({ kind, el, controls, order }, i) => {
      const values = previous?.[i];
      if (Array.isArray(values) && values.every((v) => typeof v === 'string')) {
        if (kind === 'text') controls[0].value = (values[0] || '').slice(0, 500);
        else if (kind === 'rank') order.push(...new Set(values.filter((v) => controls.some((c) => c.value === v))));
        else for (const c of controls) c.checked = values.includes(c.value);
      }
      if (kind !== 'rank') el.addEventListener('input', update);
      else for (const c of controls) c.addEventListener('click', () => {
        const at = order.indexOf(c.value);
        if (at === -1) order.push(c.value);
        else order.splice(at, 1);
        update();
      });
    });
    sync();
    forms.push({ key, panel, rows });
  }
  return {
    save: () => Object.fromEntries(forms.map(({ key, rows }) => [key, rows.map((r) => r.values)])),
    answers: () => forms.flatMap(({ panel, rows }) => rows.filter((r) => r.values.length).map((r) => ({
      panel, title: r.question,
      text: r.values.map((v, i) => r.kind === 'rank' ? (i + 1) + '. ' + v : v).join('\n'),
    }))),
  };
}
